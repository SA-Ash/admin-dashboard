import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Radio,
  MessageSquare,
  AlertTriangle,
  LogOut,
  Shield,
  FileText,
  MapPin
} from 'lucide-react';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/chat', icon: MessageSquare, label: 'Chat' },
  { path: '/users', icon: Users, label: 'User Management' },
  { path: '/groups', icon: Users, label: 'Group Management' },
  { path: '/logs', icon: FileText, label: 'Activity Logs' },
  { path: '/geofencing', icon: MapPin, label: 'Geofencing' },
  { path: '/presence', icon: Radio, label: 'Presence Monitor' },
  { path: '/rooms', icon: MessageSquare, label: 'Rooms' },
  { path: '/alerts', icon: AlertTriangle, label: 'Emergency Alerts' }
];

const Sidebar = () => {
  const handleLogout = () => {
    // Demo mode - no actual logout
    alert('Demo Mode: Logout disabled for demonstration');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <a href="/">
          <div className="logo">
            <Shield size={28} />
          </div>
          <div className="brand">
            <h1>JJAWAN</h1>
            <span>Admin Panel</span>
          </div>
        </a>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="avatar">
            AD
          </div>
          <div className="user-details">
            <span className="username">Demo Admin</span>
            <span className="role">Administrator</span>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Logout (Demo Mode)">
          <LogOut size={18} />
        </button>
      </div>

      <style>{`
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          width: var(--sidebar-width);
          background: var(--bg-secondary);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          z-index: 100;
        }

        .sidebar-header {
          padding: var(--spacing-lg);
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
          border-bottom: 1px solid var(--border-color);
        }
        .sidebar-header>a {
          display:flex;
          gap:14px
        }

        .sidebar-header .logo {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: var(--shadow-glow);
        }

        .sidebar-header .brand h1 {
          font-size: var(--font-size-lg);
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .sidebar-header .brand span {
          font-size: var(--font-size-xs);
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .sidebar-nav {
          flex: 1;
          padding: var(--spacing-md);
          display: flex;
          flex-direction: column;
          gap: var(--spacing-xs);
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
          padding: var(--spacing-sm) var(--spacing-md);
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          font-weight: 500;
          transition: all var(--transition-fast);
        }

        .nav-item:hover {
          background: var(--bg-card);
          color: var(--text-primary);
        }

        .nav-item.active {
          background: var(--primary-glow);
          color: var(--primary-light);
        }
          
        .sidebar-footer {
          padding: var(--spacing-md);
          border-top: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
        }

        .user-details {
          display: flex;
          flex-direction: column;
        }

        .user-details .username {
          font-size: var(--font-size-sm);
          font-weight: 500;
          color: var(--text-primary);
        }

        .user-details .role {
          font-size: var(--font-size-xs);
          color: var(--text-muted);
        }

        .logout-btn {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-md);
          background: transparent;
          border: 1px solid var(--border-color);
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
        }

        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          border-color: var(--danger);
          color: var(--danger);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
