import { useState, useEffect } from 'react';
import { MessageSquare, Users, Lock, Globe, ChevronRight, Loader2 } from 'lucide-react';
import Header from '../components/Layout/Header';
import { getRooms, getRoom, getRoomMembers, formatUserId } from '../api/matrixApi';

const Rooms = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [roomDetails, setRoomDetails] = useState(null);
    const [roomMembers, setRoomMembers] = useState([]);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const data = await getRooms(0, 100);
            setRooms(data.rooms || []);
        } catch (error) {
            console.error('Failed to fetch rooms:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    const handleRoomClick = async (room) => {
        setSelectedRoom(room);
        setDetailsLoading(true);
        try {
            const [details, members] = await Promise.all([
                getRoom(room.room_id),
                getRoomMembers(room.room_id)
            ]);
            setRoomDetails(details);
            setRoomMembers(members.members || []);
        } catch (error) {
            console.error('Failed to fetch room details:', error);
        } finally {
            setDetailsLoading(false);
        }
    };

    const closeDetails = () => {
        setSelectedRoom(null);
        setRoomDetails(null);
        setRoomMembers([]);
    };

    return (
        <>
            <Header
                title="Rooms"
                subtitle="View and manage Matrix rooms"
                onRefresh={fetchRooms}
            />

            <div className="page-content">
                <div className="rooms-layout">
                    {/* Rooms List */}
                    <div className="rooms-list">
                        {loading ? (
                            <div className="loading-state">
                                <Loader2 size={24} className="animate-spin" />
                                <p>Loading rooms...</p>
                            </div>
                        ) : rooms.length === 0 ? (
                            <div className="empty-state">No rooms found</div>
                        ) : (
                            rooms.map(room => (
                                <div
                                    key={room.room_id}
                                    className={`room-item ${selectedRoom?.room_id === room.room_id ? 'active' : ''}`}
                                    onClick={() => handleRoomClick(room)}
                                >
                                    <div className="room-avatar">
                                        {room.public ? <Globe size={24} /> : <Lock size={24} />}
                                    </div>
                                    <div className="room-info">
                                        <h3>{room.name || 'Unnamed Room'}</h3>
                                        <span className="room-id">{room.room_id}</span>
                                    </div>
                                    <div className="room-meta">
                                        <div className="member-count">
                                            <Users size={14} />
                                            {room.joined_members || 0}
                                        </div>
                                        <ChevronRight size={18} />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Room Details Panel */}
                    <div className={`room-details ${selectedRoom ? 'open' : ''}`}>
                        {selectedRoom && (
                            <>
                                <div className="details-header">
                                    <h2>{selectedRoom.name || 'Unnamed Room'}</h2>
                                    <button className="btn btn-secondary" onClick={closeDetails}>Close</button>
                                </div>

                                {detailsLoading ? (
                                    <div className="loading-state">
                                        <Loader2 size={24} className="animate-spin" />
                                    </div>
                                ) : (
                                    <>
                                        <div className="detail-section">
                                            <h3>Room Info</h3>
                                            <div className="detail-grid">
                                                <div className="detail-item">
                                                    <span className="label">Room ID</span>
                                                    <code>{selectedRoom.room_id}</code>
                                                </div>
                                                <div className="detail-item">
                                                    <span className="label">Type</span>
                                                    <span>{selectedRoom.public ? 'Public' : 'Private'}</span>
                                                </div>
                                                <div className="detail-item">
                                                    <span className="label">Members</span>
                                                    <span>{selectedRoom.joined_members || 0}</span>
                                                </div>
                                                <div className="detail-item">
                                                    <span className="label">Creator</span>
                                                    <span>{roomDetails?.creator ? formatUserId(roomDetails.creator) : 'Unknown'}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="detail-section">
                                            <h3>Members ({roomMembers.length})</h3>
                                            <div className="members-list">
                                                {roomMembers.map(member => (
                                                    <div key={member} className="member-item">
                                                        <div className="avatar">
                                                            {formatUserId(member).substring(0, 2).toUpperCase()}
                                                        </div>
                                                        <span>{formatUserId(member)}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </>
                        )}

                        {!selectedRoom && (
                            <div className="empty-state">
                                <MessageSquare size={48} />
                                <p>Select a room to view details</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
        .rooms-layout {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: var(--spacing-lg);
          height: calc(100vh - var(--header-height) - var(--spacing-xl) * 2);
        }

        @media (max-width: 1200px) {
          .rooms-layout {
            grid-template-columns: 1fr;
          }
          
          .room-details:not(.open) {
            display: none;
          }
        }

        .rooms-list {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          overflow-y: auto;
        }

        .room-item {
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
          padding: var(--spacing-md);
          border-bottom: 1px solid var(--border-color);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .room-item:hover {
          background: var(--bg-card-hover);
        }

        .room-item.active {
          background: var(--primary-glow);
          border-left: 3px solid var(--primary);
        }

        .room-item:last-child {
          border-bottom: none;
        }

        .room-avatar {
          width: 48px;
          height: 48px;
          background: var(--bg-input);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
        }

        .room-info {
          flex: 1;
          min-width: 0;
        }

        .room-info h3 {
          font-size: var(--font-size-md);
          font-weight: 500;
          margin: 0 0 4px 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .room-id {
          font-size: var(--font-size-xs);
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: block;
        }

        .room-meta {
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
        }

        .member-count {
          display: flex;
          align-items: center;
          gap: var(--spacing-xs);
          font-size: var(--font-size-sm);
          color: var(--text-muted);
        }

        .room-details {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: var(--spacing-lg);
          overflow-y: auto;
        }

        .details-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--spacing-lg);
          padding-bottom: var(--spacing-md);
          border-bottom: 1px solid var(--border-color);
        }

        .details-header h2 {
          font-size: var(--font-size-lg);
          font-weight: 600;
          margin: 0;
        }

        .detail-section {
          margin-bottom: var(--spacing-xl);
        }

        .detail-section h3 {
          font-size: var(--font-size-sm);
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: var(--spacing-md);
        }

        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--spacing-md);
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .detail-item .label {
          font-size: var(--font-size-xs);
          color: var(--text-muted);
        }

        .detail-item code {
          font-size: var(--font-size-xs);
          background: var(--bg-input);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
          color: var(--primary-light);
          word-break: break-all;
        }

        .members-list {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-sm);
          max-height: 300px;
          overflow-y: auto;
        }

        .member-item {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          padding: var(--spacing-sm);
          background: var(--bg-input);
          border-radius: var(--radius-md);
        }

        .member-item .avatar {
          width: 32px;
          height: 32px;
          font-size: var(--font-size-xs);
        }

        .loading-state,
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: var(--spacing-2xl);
          color: var(--text-muted);
          text-align: center;
          height: 100%;
        }

        .empty-state svg {
          margin-bottom: var(--spacing-md);
          opacity: 0.5;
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

export default Rooms;
