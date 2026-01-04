import { useState, useEffect } from 'react';
import { Radio, RefreshCw, Clock, MapPin } from 'lucide-react';
import Header from '../components/Layout/Header';
import { getUsers, getUserPresence, formatUserId, getAvatarInitials } from '../api/matrixApi';

const Presence = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, online, offline
    const [lastUpdated, setLastUpdated] = useState(null);

    const fetchPresence = async () => {
        setLoading(true);
        try {
            const data = await getUsers(0, 100);
            const usersList = data.users || [];

            // Fetch presence for each user
            const usersWithPresence = await Promise.all(
                usersList.map(async (user) => {
                    try {
                        const presence = await getUserPresence(user.name);
                        return {
                            ...user,
                            presence: presence.presence || 'offline',
                            lastActiveAgo: presence.last_active_ago,
                            statusMsg: presence.status_msg
                        };
                    } catch {
                        return {
                            ...user,
                            presence: 'offline',
                            lastActiveAgo: null,
                            statusMsg: null
                        };
                    }
                })
            );

            setUsers(usersWithPresence);
            setLastUpdated(new Date());
        } catch (error) {
            console.error('Failed to fetch presence:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPresence();

        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchPresence, 30000);
        return () => clearInterval(interval);
    }, []);

    const formatLastActive = (ms) => {
        if (!ms) return 'Unknown';
        const minutes = Math.floor(ms / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days}d ago`;
        if (hours > 0) return `${hours}h ago`;
        if (minutes > 0) return `${minutes}m ago`;
        return 'Just now';
    };

    const filteredUsers = users.filter(user => {
        if (filter === 'online') return user.presence === 'online';
        if (filter === 'offline') return user.presence !== 'online';
        return true;
    });

    const onlineCount = users.filter(u => u.presence === 'online').length;
    const offlineCount = users.filter(u => u.presence !== 'online').length;

    return (
        <>
            <Header
                title="Presence Monitor"
                subtitle="Real-time user presence and activity tracking"
                onRefresh={fetchPresence}
            />

            <div className="page-content">
                {/* Stats */}
                <div className="presence-stats">
                    <div className="presence-stat online" onClick={() => setFilter('online')}>
                        <div className="status-dot online"></div>
                        <span className="count">{onlineCount}</span>
                        <span className="label">Online</span>
                    </div>
                    <div className="presence-stat offline" onClick={() => setFilter('offline')}>
                        <div className="status-dot offline"></div>
                        <span className="count">{offlineCount}</span>
                        <span className="label">Offline</span>
                    </div>
                    <div className="presence-stat all" onClick={() => setFilter('all')}>
                        <span className="count">{users.length}</span>
                        <span className="label">Total</span>
                    </div>
                </div>

                {/* Last Updated */}
                {lastUpdated && (
                    <div className="last-updated">
                        <Clock size={14} />
                        Last updated: {lastUpdated.toLocaleTimeString()}
                        <span className="auto-refresh">Auto-refreshes every 30s</span>
                    </div>
                )}

                {/* User Cards */}
                <div className="presence-grid">
                    {loading ? (
                        <div className="loading-state">
                            <RefreshCw size={24} className="animate-spin" />
                            <p>Loading presence data...</p>
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="empty-state">
                            No users found for the selected filter
                        </div>
                    ) : (
                        filteredUsers.map(user => (
                            <div key={user.name} className={`presence-card ${user.presence}`}>
                                <div className="card-header">
                                    <div className="avatar-container">
                                        <div className="avatar avatar-lg">
                                            {getAvatarInitials(user.displayname, user.name)}
                                        </div>
                                        <div className={`presence-indicator ${user.presence}`}></div>
                                    </div>
                                    <div className="user-info">
                                        <h3>{user.displayname || formatUserId(user.name)}</h3>
                                    </div>
                                      <code>{user.name}</code>
                                </div>
                                <div className="card-details">
                                    <div className="detail-row">
                                        <Radio size={14} />
                                        <span className={`status-text ${user.presence}`}>
                                            {user.presence === 'online' ? 'Online' :
                                                user.presence === 'unavailable' ? 'Away' : 'Offline'}
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <Clock size={14} />
                                        <span>
                                            {user.presence === 'online' ? 'Active now' : formatLastActive(user.lastActiveAgo)}
                                        </span>
                                    </div>
                                    {user.statusMsg && (
                                        <div className="status-message">
                                            "{user.statusMsg}"
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <style>{`
        .presence-stats {
          display: flex;
          gap: var(--spacing-md);
          margin-bottom: var(--spacing-lg);
        }

        .presence-stat {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          padding: var(--spacing-md) var(--spacing-lg);
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .presence-stat:hover {
          border-color: var(--primary);
        }

        .presence-stat .count {
          font-size: var(--font-size-xl);
          font-weight: 700;
          color: var(--text-primary);
        }

        .presence-stat .label {
          color: var(--text-muted);
          font-size: var(--font-size-sm);
        }

        .last-updated {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          font-size: var(--font-size-sm);
          color: var(--text-muted);
          margin-bottom: var(--spacing-lg);
        }

        .auto-refresh {
          margin-left: var(--spacing-md);
          padding: 2px 8px;
          background: var(--bg-card);
          border-radius: var(--radius-sm);
          font-size: var(--font-size-xs);
        }

        .presence-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: var(--spacing-md);
        }

        .presence-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: var(--spacing-lg);
          transition: all var(--transition-fast);
        }

        .presence-card:hover {
          border-color: var(--border-color-hover);
          transform: translateY(-2px);
        }

        .presence-card.online {
          border-left: 3px solid var(--online);
        }

        .presence-card.offline,
        .presence-card.unavailable {
          border-left: 3px solid var(--offline);
        }

        .presence-card .card-header {
          gap: var(--spacing-md);
          margin-bottom: var(--spacing-md);
        }

        .avatar-container {
          position: relative;
        }

        .presence-indicator {
          position: absolute;
          bottom: 2px;
          right: 2px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 3px solid var(--bg-card);
        }

        .presence-indicator.online {
          background: var(--online);
          box-shadow: 0 0 8px var(--online);
        }

        .presence-indicator.offline,
        .presence-indicator.unavailable {
          background: var(--offline);
        }

        .presence-card .user-info h3 {
          font-size: var(--font-size-md);
          font-weight: 600;
          margin: 0 0 4px 0;
        }

        .presence-card code {
          font-size: var(--font-size-xs);
          color: var(--text-muted);
          background: var(--bg-input);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
        }

        .card-details {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-sm);
        }

        .detail-row {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          font-size: var(--font-size-sm);
          color: var(--text-secondary);
        }

        .status-text.online {
          color: var(--online);
        }

        .status-message {
          font-style: italic;
          color: var(--text-muted);
          font-size: var(--font-size-sm);
          padding: var(--spacing-sm);
          background: var(--bg-input);
          border-radius: var(--radius-sm);
          margin-top: var(--spacing-sm);
        }

        .loading-state,
        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: var(--spacing-2xl);
          color: var(--text-muted);
        }

        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--spacing-md);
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

export default Presence;
