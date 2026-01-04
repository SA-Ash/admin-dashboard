import { useState, useEffect } from 'react';
import { FileText, Filter, Download, Search, Loader2, MessageSquare, AlertTriangle, LogIn, LogOut as LogOutIcon, UserPlus, Users } from 'lucide-react';
import Header from '../components/Layout/Header';
import { getRecentActivity, getAllRooms, getUsers } from '../api/matrixApi';

const Logs = () => {
    const [logs, setLogs] = useState([]);
    const [filteredLogs, setFilteredLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [autoRefresh, setAutoRefresh] = useState(true);

    useEffect(() => {
        fetchLogs();

        if (autoRefresh) {
            const interval = setInterval(fetchLogs, 10000); // Refresh every 10 seconds
            return () => clearInterval(interval);
        }
    }, [autoRefresh]);

    useEffect(() => {
        applyFilters();
    }, [logs, filterType, searchTerm]);

    const fetchLogs = async () => {
        try {
            const activity = await getRecentActivity();
            const parsedLogs = parseActivityToLogs(activity);
            setLogs(parsedLogs);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch logs:', error);
            setLoading(false);
        }
    };

    const parseActivityToLogs = (activity) => {
        const logs = [];

        if (activity.rooms?.join) {
            Object.entries(activity.rooms.join).forEach(([roomId, roomData]) => {
                // Parse timeline events
                roomData.timeline?.events?.forEach(event => {
                    if (event.type === 'm.room.message') {
                        logs.push({
                            id: event.event_id,
                            type: 'message',
                            userId: event.sender,
                            roomId: roomId,
                            timestamp: event.origin_server_ts,
                            details: `Message sent to room`
                        });
                    } else if (event.type === 'm.room.member') {
                        const membership = event.content?.membership;
                        if (membership === 'join') {
                            logs.push({
                                id: event.event_id,
                                type: 'room_join',
                                userId: event.sender,
                                roomId: roomId,
                                timestamp: event.origin_server_ts,
                                details: `Joined room`
                            });
                        } else if (membership === 'leave') {
                            logs.push({
                                id: event.event_id,
                                type: 'room_leave',
                                userId: event.sender,
                                roomId: roomId,
                                timestamp: event.origin_server_ts,
                                details: `Left room`
                            });
                        }
                    }
                });
            });
        }

        // Sort by timestamp (newest first)
        return logs.sort((a, b) => b.timestamp - a.timestamp);
    };

    const applyFilters = () => {
        let filtered = logs;

        // Filter by type
        if (filterType !== 'all') {
            filtered = filtered.filter(log => log.type === filterType);
        }

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(log =>
                log.userId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                log.roomId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                log.details.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredLogs(filtered);
    };

    const exportLogs = () => {
        const csv = [
            ['Timestamp', 'Type', 'User', 'Room', 'Details'].join(','),
            ...filteredLogs.map(log => [
                new Date(log.timestamp).toISOString(),
                log.type,
                log.userId,
                log.roomId || '',
                log.details
            ].join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `activity-logs-${Date.now()}.csv`;
        a.click();
    };

    const getEventIcon = (type) => {
        switch (type) {
            case 'message': return <MessageSquare size={18} />;
            case 'alert': return <AlertTriangle size={18} />;
            case 'login': return <LogIn size={18} />;
            case 'failed_login': return <LogOutIcon size={18} />;
            case 'room_join': return <UserPlus size={18} />;
            case 'room_leave': return <LogOutIcon size={18} />;
            case 'user_created': return <UserPlus size={18} />;
            default: return <Users size={18} />;
        }
    };

    const getEventColor = (type) => {
        switch (type) {
            case 'message': return 'blue';
            case 'alert': return 'red';
            case 'login': return 'green';
            case 'failed_login': return 'red';
            case 'room_join': return 'purple';
            case 'room_leave': return 'gray';
            case 'user_created': return 'green';
            default: return 'gray';
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleString();
    };

    const formatUserId = (userId) => {
        return userId.replace(/@|:.*$/g, '');
    };

    return (
        <>
            <Header
                title="Activity Logs"
                subtitle="Comprehensive system activity monitoring"
                onRefresh={fetchLogs}
            />

            <div className="page-content">
                <div className="logs-controls">
                    <div className="filters">
                        <div className="filter-group">
                            <Filter size={18} />
                            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                                <option value="all">All Events</option>
                                <option value="message">Messages</option>
                                <option value="alert">Alerts</option>
                                <option value="login">Logins</option>
                                <option value="failed_login">Failed Logins</option>
                                <option value="room_join">Room Joins</option>
                                <option value="room_leave">Room Leaves</option>
                                <option value="user_created">User Created</option>
                            </select>
                        </div>

                        <div className="search-box">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search logs..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <label className="auto-refresh">
                            <input
                                type="checkbox"
                                checked={autoRefresh}
                                onChange={(e) => setAutoRefresh(e.target.checked)}
                            />
                            Auto-refresh
                        </label>
                    </div>

                    <button className="btn btn-secondary" onClick={exportLogs}>
                        <Download size={18} />
                        Export CSV
                    </button>
                </div>

                <div className="logs-container">
                    {loading ? (
                        <div className="loading-state">
                            <Loader2 size={32} className="animate-spin" />
                            <p>Loading activity logs...</p>
                        </div>
                    ) : filteredLogs.length === 0 ? (
                        <div className="empty-state">
                            <FileText size={48} />
                            <h3>No logs found</h3>
                            <p>No activity matches your filters</p>
                        </div>
                    ) : (
                        <div className="logs-list">
                            {filteredLogs.map(log => (
                                <div key={log.id} className={`log-entry ${getEventColor(log.type)}`}>
                                    <div className="log-icon">
                                        {getEventIcon(log.type)}
                                    </div>
                                    <div className="log-content">
                                        <div className="log-header">
                                            <span className="log-type">{log.type.replace('_', ' ').toUpperCase()}</span>
                                            <span className="log-time">{formatTime(log.timestamp)}</span>
                                        </div>
                                        <div className="log-details">
                                            <strong>{formatUserId(log.userId)}</strong> - {log.details}
                                            {log.roomId && <span className="room-id"> in {log.roomId.substring(0, 20)}...</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .logs-controls {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: var(--spacing-lg);
                    gap: var(--spacing-md);
                    flex-wrap: wrap;
                }

                .filters {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-md);
                    flex: 1;
                }

                .filter-group {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                }

                .filter-group select {
                    padding: var(--spacing-sm) var(--spacing-md);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-md);
                    background: var(--bg-input);
                    color: var(--text-primary);
                    outline: none;
                }

                .search-box {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                    padding: var(--spacing-sm) var(--spacing-md);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-md);
                    background: var(--bg-input);
                    flex: 1;
                    max-width: 400px;
                }

                .search-box input {
                    flex: 1;
                    border: none;
                    background: transparent;
                    outline: none;
                    color: var(--text-primary);
                }

                .auto-refresh {
                    display: flex;
                    align-items: center;
                    gap: var(--spacing-sm);
                    cursor: pointer;
                }

                .logs-container {
                    background: var(--bg-card);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-lg);
                    min-height: 500px;
                }

                .logs-list {
                    padding: var(--spacing-md);
                }

                .log-entry {
                    display: flex;
                    gap: var(--spacing-md);
                    padding: var(--spacing-md);
                    border-left: 3px solid;
                    border-radius: var(--radius-md);
                    margin-bottom: var(--spacing-sm);
                    background: var(--bg-input);
                    transition: all var(--transition-fast);
                }

                .log-entry:hover {
                    background: var(--bg-card-hover);
                }

                .log-entry.blue { border-color: #3b82f6; }
                .log-entry.red { border-color: #ef4444; }
                .log-entry.green { border-color: #10b981; }
                .log-entry.purple { border-color: #8b5cf6; }
                .log-entry.gray { border-color: #6b7280; }

                .log-icon {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: var(--bg-card);
                    flex-shrink: 0;
                }

                .log-content {
                    flex: 1;
                    min-width: 0;
                }

                .log-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 4px;
                }

                .log-type {
                    font-size: var(--font-size-xs);
                    font-weight: 600;
                    color: var(--text-muted);
                    text-transform: uppercase;
                }

                .log-time {
                    font-size: var(--font-size-xs);
                    color: var(--text-muted);
                }

                .log-details {
                    color: var(--text-primary);
                }

                .room-id {
                    font-size: var(--font-size-xs);
                    color: var(--text-muted);
                    font-family: monospace;
                }

                .loading-state, .empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: var(--spacing-xl);
                    color: var(--text-muted);
                    gap: var(--spacing-md);
                    min-height: 400px;
                }

                .empty-state h3 {
                    margin: 0;
                    color: var(--text-secondary);
                }

                .animate-spin {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </>
    );
};

export default Logs;
