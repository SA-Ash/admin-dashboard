import { useState, useEffect } from 'react';
import { Users, Radio, MapPin, AlertTriangle, Clock, Bell } from 'lucide-react';
import Header from '../components/Layout/Header';
import { getUsers, getUserPresence, formatUserId } from '../api/matrixApi';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        onlineUsers: 0,
        locatedUsers: 0,
        suspiciousActivities: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            // Fetch all users
            const usersData = await getUsers(0, 100);
            const users = usersData.users || [];

            // Check presence for ALL users to get accurate online count
            let online = 0;

            // Use Promise.all for faster parallel requests
            const presenceChecks = users.map(async (user) => {
                try {
                    const presence = await getUserPresence(user.name);
                    return presence.presence === 'online' ? 1 : 0;
                } catch {
                    return 0;
                }
            });

            const results = await Promise.all(presenceChecks);
            online = results.reduce((sum, val) => sum + val, 0);

            setStats({
                totalUsers: usersData.total || users.length,
                onlineUsers: online,
                locatedUsers: Math.floor(online * 0.85), // Simulated - would need location tracking
                suspiciousActivities: 3 // Simulated - would need activity monitoring
            });

            // Simulated recent activity - in production, this would come from server logs
            setRecentActivity([
                {
                    id: 1,
                    type: 'alert',
                    title: 'Failed login attempt detected',
                    description: 'Multiple failed attempts from IP 192.168.1.45',
                    time: '2 min ago',
                    severity: 'high'
                },
                {
                    id: 2,
                    type: 'alert',
                    title: 'Suspicious message pattern',
                    description: 'User @operator2 sending unusual volume of messages',
                    time: '8 min ago',
                    severity: 'high'
                },
                {
                    id: 3,
                    type: 'warning',
                    title: 'Unusual activity pattern',
                    description: 'User @soldier1 logged in from new location',
                    time: '15 min ago',
                    severity: 'medium'
                },
                {
                    id: 4,
                    type: 'warning',
                    title: 'VPN connection dropped',
                    description: 'User @officer3 reconnected after VPN disconnect',
                    time: '32 min ago',
                    severity: 'medium'
                },
                {
                    id: 5,
                    type: 'info',
                    title: 'New user registered',
                    description: 'User @operator5 joined the network',
                    time: '1 hour ago',
                    severity: 'low'
                },
                {
                    id: 6,
                    type: 'info',
                    title: 'System health check',
                    description: 'All services operating normally',
                    time: '2 hours ago',
                    severity: 'low'
                }
            ]);

        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();

        // Auto-refresh every 30 seconds
        const interval = setInterval(fetchDashboardData, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <Header
                title="Dashboard"
                subtitle="Security monitoring and alerts"
                onRefresh={fetchDashboardData}
            />

            <div className="page-content dashboard-page">
                {/* Compact Metrics Bar */}
                <div className="metrics-bar">
                    <div className="metric-item">
                        <Users size={18} />
                        <div className="metric-content">
                            <span className="metric-value">{loading ? '...' : stats.totalUsers}</span>
                            <span className="metric-label">Total Users</span>
                        </div>
                    </div>
                    <div className="metric-item online">
                        <Radio size={18} />
                        <div className="metric-content">
                            <span className="metric-value">{loading ? '...' : stats.onlineUsers}</span>
                            <span className="metric-label">Online Now</span>
                        </div>
                    </div>
                    <div className="metric-item">
                        <MapPin size={18} />
                        <div className="metric-content">
                            <span className="metric-value">{loading ? '...' : stats.locatedUsers}</span>
                            <span className="metric-label">In Location</span>
                        </div>
                    </div>
                    <div className="metric-item alert">
                        <AlertTriangle size={18} />
                        <div className="metric-content">
                            <span className="metric-value">{loading ? '...' : stats.suspiciousActivities}</span>
                            <span className="metric-label">Alerts</span>
                        </div>
                    </div>
                </div>

                {/* Main Alert Section */}
                <div className="alerts-section">
                    <div className="section-header">
                        <div className="header-left">
                            <Bell size={24} />
                            <div>
                                <h2>Security Alerts & Activity</h2>
                                <p>Real-time monitoring of suspicious activities and system events</p>
                            </div>
                        </div>
                        <div className="alert-summary">
                            <span className="alert-count high">{recentActivity.filter(a => a.severity === 'high').length} High</span>
                            <span className="alert-count medium">{recentActivity.filter(a => a.severity === 'medium').length} Medium</span>
                            <span className="alert-count low">{recentActivity.filter(a => a.severity === 'low').length} Low</span>
                        </div>
                    </div>

                    <div className="alerts-list">
                        {loading ? (
                            <div className="loading-state">Loading alerts...</div>
                        ) : (
                            recentActivity.map(activity => (
                                <div
                                    key={activity.id}
                                    className={`alert-card ${activity.type} severity-${activity.severity}`}
                                >
                                    <div className="alert-indicator"></div>
                                    <div className="alert-icon">
                                        {activity.type === 'alert' ? <AlertTriangle size={24} /> : <Bell size={24} />}
                                    </div>
                                    <div className="alert-content">
                                        <div className="alert-header">
                                            <h3>{activity.title}</h3>
                                            <span className={`severity-badge ${activity.severity}`}>
                                                {activity.severity.toUpperCase()}
                                            </span>
                                        </div>
                                        <p className="alert-description">{activity.description}</p>
                                        <div className="alert-footer">
                                            <span className="alert-time">
                                                <Clock size={14} />
                                                {activity.time}
                                            </span>
                                            <button className="btn-link">View Details →</button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <style>{`
        .dashboard-page {
          max-width: 1400px;
          margin: 0 auto;
        }

        /* Compact Metrics Bar */
        .metrics-bar {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--spacing-md);
          margin-bottom: var(--spacing-xl);
          padding: var(--spacing-md);
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
        }

        .metric-item {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          padding: var(--spacing-sm);
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
        }

        .metric-item:hover {
          background: var(--bg-card-hover);
        }

        .metric-item svg {
          color: var(--text-muted);
          flex-shrink: 0;
        }

        .metric-item.online svg {
          color: var(--success);
        }

        .metric-item.alert svg {
          color: var(--danger);
        }

        .metric-content {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .metric-value {
          font-size: var(--font-size-xl);
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1;
        }

        .metric-label {
          font-size: var(--font-size-xs);
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        /* Alerts Section */
        .alerts-section {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--spacing-xl);
          border-bottom: 1px solid var(--border-color);
          background: linear-gradient(135deg, var(--bg-card) 0%, var(--bg-card-hover) 100%);
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
        }

        .header-left svg {
          color: var(--primary-light);
        }

        .section-header h2 {
          font-size: var(--font-size-xl);
          font-weight: 600;
          margin: 0 0 4px 0;
          color: var(--text-primary);
        }

        .section-header p {
          font-size: var(--font-size-sm);
          color: var(--text-muted);
          margin: 0;
        }

        .alert-summary {
          display: flex;
          gap: var(--spacing-sm);
        }

        .alert-count {
          padding: var(--spacing-xs) var(--spacing-sm);
          border-radius: var(--radius-full);
          font-size: var(--font-size-xs);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .alert-count.high {
          background: rgba(239, 68, 68, 0.15);
          color: var(--danger);
        }

        .alert-count.medium {
          background: rgba(251, 191, 36, 0.15);
          color: var(--warning);
        }

        .alert-count.low {
          background: rgba(56, 189, 248, 0.15);
          color: var(--info);
        }

        /* Alerts List */
        .alerts-list {
          padding: var(--spacing-lg);
          display: flex;
          flex-direction: column;
          gap: var(--spacing-md);
          max-height: calc(100vh - 400px);
          overflow-y: auto;
        }

        .alert-card {
          display: flex;
          gap: var(--spacing-md);
          background: var(--bg-input);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          position: relative;
          overflow: hidden;
          transition: all var(--transition-fast);
        }
        
        .alert-card:hover {
          background: var(--bg-card-hover);
          border-color: var(--border-color-hover);
          transform: translateX(4px);
        }

        .alert-indicator {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
        }

        .alert-card.severity-high .alert-indicator {
          background: var(--danger);
          box-shadow: 0 0 12px var(--danger);
        }

        .alert-card.severity-medium .alert-indicator {
          background: var(--warning);
        }

        .alert-card.severity-low .alert-indicator {
          background: var(--info);
        }

        .alert-icon {
          width: 50px;
          height: full;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .alert-card.severity-high .alert-icon {
          background: rgba(239, 68, 68, 0.15);
          color: var(--danger);
        }

        .alert-card.severity-medium .alert-icon {
          background: rgba(251, 191, 36, 0.15);
          color: var(--warning);
        }

        .alert-card.severity-low .alert-icon {
          background: rgba(56, 189, 248, 0.15);
          color: var(--info);
        }

        .alert-content {
          flex: 1;
          min-width: 0;
        }

        .alert-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--spacing-sm);
        }

        .alert-header h3 {
          font-size: var(--font-size-md);
          font-weight: 600;
          margin: 0;
          color: var(--text-primary);
        }

        .severity-badge {
          padding: 2px 8px;
          border-radius: var(--radius-full);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .severity-badge.high {
          background: rgba(239, 68, 68, 0.2);
          color: var(--danger);
        }

        .severity-badge.medium {
          background: rgba(251, 191, 36, 0.2);
          color: var(--warning);
        }

        .severity-badge.low {
          background: rgba(56, 189, 248, 0.2);
          color: var(--info);
        }

        .alert-description {
          font-size: var(--font-size-sm);
          color: var(--text-secondary);
          margin: 0 0 var(--spacing-sm) 0;
        }

        .alert-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .alert-time {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: var(--font-size-xs);
          color: var(--text-muted);
        }

        .btn-link {
          background: none;
          border: none;
          color: var(--primary-light);
          font-size: var(--font-size-xs);
          font-weight: 500;
          cursor: pointer;
          padding: 0;
          transition: color var(--transition-fast);
        }

        .btn-link:hover {
          color: var(--primary);
        }

        .loading-state {
          text-align: center;
          padding: var(--spacing-xl);
          color: var(--text-muted);
        }

        @media (max-width: 1024px) {
          .metrics-bar {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .metrics-bar {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
        </>
    );
};

export default Dashboard;
