import { Bell, Search, RefreshCw } from 'lucide-react';
import { useState } from 'react';

const Header = ({ title, subtitle, onRefresh }) => {
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <header className="app-header">
            <div className="header-left">
                <div className="page-title">
                    <h1>{title}</h1>
                    {subtitle && <p>{subtitle}</p>}
                </div>
            </div>

            <div className="header-right">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {onRefresh && (
                    <button className="header-btn" onClick={onRefresh} title="Refresh">
                        <RefreshCw size={18} />
                    </button>
                )}

                <button className="header-btn notification-btn">
                    <Bell size={18} />
                    <span className="notification-badge">3</span>
                </button>
            </div>

            <style>{`
        .app-header {
          height: var(--header-height);
          padding: 0 var(--spacing-xl);
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: var(--spacing-lg);
        }

        .page-title h1 {
          font-size: var(--font-size-xl);
          font-weight: 600;
          color: var(--text-primary);
          margin: 0;
        }

        .page-title p {
          font-size: var(--font-size-sm);
          color: var(--text-muted);
          margin: 0;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          padding: var(--spacing-sm) var(--spacing-md);
          background: var(--bg-input);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
        }

        .search-box:focus-within {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-glow);
        }

        .search-box svg {
          color: var(--text-muted);
        }

        .search-box input {
          background: transparent;
          border: none;
          outline: none;
          color: var(--text-primary);
          font-family: var(--font-family);
          font-size: var(--font-size-sm);
          width: 200px;
        }

        .search-box input::placeholder {
          color: var(--text-muted);
        }

        .header-btn {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
          position: relative;
        }

        .header-btn:hover {
          background: var(--bg-card-hover);
          color: var(--text-primary);
          border-color: var(--border-color-hover);
        }

        .notification-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          width: 18px;
          height: 18px;
          background: var(--danger);
          border-radius: 50%;
          font-size: 10px;
          font-weight: 600;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
        </header>
    );
};

export default Header;
