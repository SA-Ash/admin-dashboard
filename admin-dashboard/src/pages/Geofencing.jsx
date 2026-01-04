import { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Polygon, Marker, DrawingManager } from '@react-google-maps/api';
import { MapPin, Plus, Trash2, Users, AlertTriangle } from 'lucide-react';
import Header from '../components/Layout/Header';
import { getGeofences, createGeofence, deleteGeofence, getUserLocations } from '../api/matrixApi';

const GOOGLE_MAPS_API_KEY = 'AIzaSyCfMXbdtqjjLBdT217VqhTb4aHbMmqC2SQ';

const libraries = ['drawing'];

const mapContainerStyle = {
    width: '100%',
    height: '600px'
};

const defaultCenter = {
    lat: 28.6139, // Delhi, India - change to your location
    lng: 77.2090
};

const Geofencing = () => {
    const [geofences, setGeofences] = useState([]);
    const [selectedGeofence, setSelectedGeofence] = useState(null);
    const [userLocations, setUserLocations] = useState([]);
    const [map, setMap] = useState(null);
    const [drawingMode, setDrawingMode] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newGeofence, setNewGeofence] = useState({
        name: '',
        description: '',
        coordinates: [],
        alertOnExit: true,
        alertOnEntry: false
    });

    useEffect(() => {
        loadGeofences();
        loadUserLocations();

        // Refresh user locations every 30 seconds
        const interval = setInterval(loadUserLocations, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadGeofences = async () => {
        try {
            const data = await getGeofences();
            setGeofences(data);
        } catch (error) {
            console.error('Failed to load geofences:', error);
        }
    };

    const loadUserLocations = async () => {
        try {
            const data = await getUserLocations();
            setUserLocations(data);
        } catch (error) {
            console.error('Failed to load user locations:', error);
        }
    };

    const onPolygonComplete = (polygon) => {
        const path = polygon.getPath();
        const coordinates = [];

        for (let i = 0; i < path.getLength(); i++) {
            const point = path.getAt(i);
            coordinates.push({
                lat: point.lat(),
                lng: point.lng()
            });
        }

        setNewGeofence({ ...newGeofence, coordinates });
        polygon.setMap(null);
        setDrawingMode(null);
        setShowCreateModal(true);
    };

    const handleCreateGeofence = async (e) => {
        e.preventDefault();

        try {
            const geofence = {
                id: `zone_${Date.now()}`,
                ...newGeofence,
                createdAt: Date.now()
            };

            await createGeofence(geofence);

            setGeofences([...geofences, geofence]);
            setShowCreateModal(false);
            setNewGeofence({
                name: '',
                description: '',
                coordinates: [],
                alertOnExit: true,
                alertOnEntry: false
            });
            alert('Geofence created successfully!');
        } catch (error) {
            alert('Failed to create geofence: ' + error.message);
        }
    };

    const handleDeleteGeofence = async (geofenceId) => {
        if (!confirm('Delete this geofence?')) return;

        try {
            await deleteGeofence(geofenceId);

            setGeofences(geofences.filter(g => g.id !== geofenceId));
            setSelectedGeofence(null);
            alert('Geofence deleted successfully!');
        } catch (error) {
            alert('Failed to delete geofence: ' + error.message);
        }
    };

    const isUserInsideZone = (user, zoneId) => {
        return user.insideZones?.includes(zoneId);
    };

    const getUsersInZone = (zoneId) => {
        return userLocations.filter(user => isUserInsideZone(user, zoneId));
    };

    const getUsersOutsideAllZones = () => {
        return userLocations.filter(user => !user.insideZones || user.insideZones.length === 0);
    };

    const formatUserId = (userId) => {
        return userId.replace(/@|:.*$/g, '');
    };

    return (
        <>
            <Header
                title="Geofencing"
                subtitle="Define perimeters and monitor user locations"
                onRefresh={() => { loadGeofences(); loadUserLocations(); }}
            />

            <div className="page-content">
                <div className="geofencing-container">
                    {/* Zones Sidebar */}
                    <div className="zones-panel">
                        <div className="panel-header">
                            <h3><MapPin size={18} /> Geofences ({geofences.length})</h3>
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={() => setDrawingMode('polygon')}
                            >
                                <Plus size={16} />
                                Draw Zone
                            </button>
                        </div>

                        <div className="zones-list">
                            {geofences.map(zone => {
                                const usersInZone = getUsersInZone(zone.id);
                                return (
                                    <div
                                        key={zone.id}
                                        className={`zone-card ${selectedGeofence?.id === zone.id ? 'active' : ''}`}
                                        onClick={() => setSelectedGeofence(zone)}
                                    >
                                        <div className="zone-info">
                                            <div className="zone-name">{zone.name}</div>
                                            <div className="zone-meta">
                                                <Users size={14} />
                                                {usersInZone.length} users inside
                                            </div>
                                        </div>
                                        <button
                                            className="btn-icon"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteGeofence(zone.id);
                                            }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Breach Alerts */}
                        <div className="breach-alerts">
                            <h4><AlertTriangle size={16} /> Outside All Zones</h4>
                            {getUsersOutsideAllZones().map(user => (
                                <div key={user.userId} className="breach-alert">
                                    🔴 {formatUserId(user.userId)}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Map */}
                    <div className="map-panel">
                        <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY} libraries={libraries}>
                            <GoogleMap
                                mapContainerStyle={mapContainerStyle}
                                center={defaultCenter}
                                zoom={13}
                                onLoad={setMap}
                            >
                                {/* Drawing Manager */}
                                {drawingMode && (
                                    <DrawingManager
                                        drawingMode={drawingMode}
                                        onPolygonComplete={onPolygonComplete}
                                        options={{
                                            drawingControl: false,
                                            polygonOptions: {
                                                fillColor: '#2196F3',
                                                fillOpacity: 0.3,
                                                strokeColor: '#2196F3',
                                                strokeWeight: 2,
                                                editable: false
                                            }
                                        }}
                                    />
                                )}

                                {/* Geofence Polygons */}
                                {geofences.map(zone => (
                                    <Polygon
                                        key={zone.id}
                                        paths={zone.coordinates}
                                        options={{
                                            fillColor: selectedGeofence?.id === zone.id ? '#4CAF50' : '#2196F3',
                                            fillOpacity: 0.3,
                                            strokeColor: selectedGeofence?.id === zone.id ? '#4CAF50' : '#2196F3',
                                            strokeWeight: 2
                                        }}
                                        onClick={() => setSelectedGeofence(zone)}
                                    />
                                ))}

                                {/* User Location Markers */}
                                {userLocations.map(user => (
                                    <Marker
                                        key={user.userId}
                                        position={{ lat: user.latitude, lng: user.longitude }}
                                        icon={{
                                            path: window.google?.maps?.SymbolPath?.CIRCLE,
                                            scale: 8,
                                            fillColor: user.insideZones?.length > 0 ? '#4CAF50' : '#f44336',
                                            fillOpacity: 1,
                                            strokeColor: '#ffffff',
                                            strokeWeight: 2
                                        }}
                                        title={formatUserId(user.userId)}
                                    />
                                ))}
                            </GoogleMap>
                        </LoadScript>

                        {drawingMode && (
                            <div className="drawing-hint">
                                Click on the map to draw a polygon. Click the first point again to complete.
                                <button className="btn btn-secondary btn-sm" onClick={() => setDrawingMode(null)}>
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Create Geofence Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Create Geofence</h2>
                        <form onSubmit={handleCreateGeofence}>
                            <div className="form-group">
                                <label>Zone Name *</label>
                                <input
                                    type="text"
                                    value={newGeofence.name}
                                    onChange={(e) => setNewGeofence({ ...newGeofence, name: e.target.value })}
                                    required
                                    placeholder="e.g., Headquarters"
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <input
                                    type="text"
                                    value={newGeofence.description}
                                    onChange={(e) => setNewGeofence({ ...newGeofence, description: e.target.value })}
                                    placeholder="e.g., Main office perimeter"
                                />
                            </div>
                            <div className="form-group">
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={newGeofence.alertOnExit}
                                        onChange={(e) => setNewGeofence({ ...newGeofence, alertOnExit: e.target.checked })}
                                    />
                                    Alert when user exits zone
                                </label>
                            </div>
                            <div className="form-group">
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={newGeofence.alertOnEntry}
                                        onChange={(e) => setNewGeofence({ ...newGeofence, alertOnEntry: e.target.checked })}
                                    />
                                    Alert when user enters zone
                                </label>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Create Geofence
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .geofencing-container {
                    display: grid;
                    grid-template-columns: 350px 1fr;
                    gap: var(--spacing-lg);
                    height: calc(100vh - 180px);
                }

                .zones-panel {
                    background: var(--bg-card);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-lg);
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }

                .panel-header {
                    padding: var(--spacing-md);
                    border-bottom: 1px solid var(--border-color);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background: var(--bg-input);
                }

                .panel-header h3 {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                    margin: 0;
                    font-size: var(--font-size-md);
                }

                .zones-list {
                    flex: 1;
                    overflow-y: auto;
                    padding: var(--spacing-sm);
                }

                .zone-card {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: var(--spacing-md);
                    border-radius: var(--radius-md);
                    cursor: pointer;
                    transition: background var(--transition-fast);
                    margin-bottom: var(--spacing-xs);
                    border: 1px solid var(--border-color);
                }

                .zone-card:hover {
                    background: var(--bg-card-hover);
                }

                .zone-card.active {
                    background: var(--primary-glow);
                    border-color: var(--primary);
                }

                .zone-info {
                    flex: 1;
                }

                .zone-name {
                    font-weight: 500;
                    margin-bottom: 4px;
                }

                .zone-meta {
                    font-size: var(--font-size-xs);
                    color: var(--text-muted);
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .btn-icon {
                    background: none;
                    border: none;
                    color: var(--text-muted);
                    cursor: pointer;
                    padding: 4px;
                    border-radius: var(--radius-sm);
                    transition: all var(--transition-fast);
                }

                .btn-icon:hover {
                    background: var(--danger);
                    color: white;
                }

                .breach-alerts {
                    padding: var(--spacing-md);
                    border-top: 1px solid var(--border-color);
                    background: var(--bg-input);
                }

                .breach-alerts h4 {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                    margin: 0 0 var(--spacing-sm) 0;
                    font-size: var(--font-size-sm);
                    color: var(--danger);
                }

                .breach-alert {
                    padding: var(--spacing-sm);
                    background: rgba(244, 67, 54, 0.1);
                    border-left: 3px solid var(--danger);
                    border-radius: var(--radius-sm);
                    font-size: var(--font-size-sm);
                    margin-bottom: var(--spacing-xs);
                }

                .map-panel {
                    background: var(--bg-card);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-lg);
                    overflow: hidden;
                    position: relative;
                }

                .drawing-hint {
                    position: absolute;
                    top: var(--spacing-md);
                    left: 50%;
                    transform: translateX(-50%);
                    background: var(--bg-card);
                    padding: var(--spacing-md);
                    border-radius: var(--radius-md);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-md);
                    z-index: 1000;
                }

                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                }

                .modal {
                    background: var(--bg-card);
                    border-radius: var(--radius-lg);
                    padding: var(--spacing-xl);
                    max-width: 500px;
                    width: 90%;
                }

                .modal h2 {
                    margin: 0 0 var(--spacing-lg) 0;
                }

                .form-group {
                    margin-bottom: var(--spacing-md);
                }

                .form-group label {
                    display: block;
                    margin-bottom: var(--spacing-xs);
                    font-weight: 500;
                    color: var(--text-secondary);
                }

                .form-group input[type="text"] {
                    width: 100%;
                    padding: var(--spacing-sm);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-md);
                    background: var(--bg-input);
                    color: var(--text-primary);
                }

                .form-group input[type="checkbox"] {
                    margin-right: var(--spacing-sm);
                }

                .modal-actions {
                    display: flex;
                    gap: var(--spacing-sm);
                    justify-content: flex-end;
                    margin-top: var(--spacing-lg);
                }
            `}</style>
        </>
    );
};

export default Geofencing;
