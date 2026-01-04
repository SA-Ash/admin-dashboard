import { useState } from 'react';
import { AlertTriangle, Send, Clock, Bell, Radio, Volume2 } from 'lucide-react';
import Header from '../components/Layout/Header';
import { sendEmergencyAlert } from '../api/matrixApi';
import { toast } from 'sonner';

const Alerts = () => {
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('emergency');
  const [alertHistory, setAlertHistory] = useState([
    {
      id: 1,
      type: 'emergency',
      message: 'All personnel report to base immediately',
      sentAt: new Date(Date.now() - 3600000),
      sentBy: 'admin',
      recipients: 24
    },
    {
      id: 2,
      type: 'warning',
      message: 'Network maintenance scheduled for 2300 hours',
      sentAt: new Date(Date.now() - 86400000),
      sentBy: 'admin',
      recipients: 24
    },
    {
      id: 3,
      type: 'info',
      message: 'Weekly briefing moved to 0800 hours tomorrow',
      sentAt: new Date(Date.now() - 172800000),
      sentBy: 'admin',
      recipients: 18
    }
  ]);
  const [sending, setSending] = useState(false);

  const handleSendAlert = async (e) => {
    e.preventDefault();
    if (!alertMessage.trim()) return;

    setSending(true);

    try {
      // Send via Matrix API
      await sendEmergencyAlert(alertMessage, alertType);

      // Add to local history
      const newAlert = {
        id: Date.now(),
        type: alertType,
        message: alertMessage,
        sentAt: new Date(),
        sentBy: 'admin',
        recipients: 24
      };

      setAlertHistory([newAlert, ...alertHistory]);
      setAlertMessage('');
      toast.success('✅ Alert sent successfully to all users!');
    } catch (error) {
      toast.error('❌ Failed to send alert: ' + error.message);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (date) => {
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    const minutes = Math.floor(diff / 60000);
    return minutes > 0 ? `${minutes}m ago` : 'Just now';
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'emergency': return AlertTriangle;
      case 'warning': return Bell;
      default: return Radio;
    }
  };

  return (
    <>
      <Header
        title="Emergency Alerts"
        subtitle="Broadcast messages to dedicated rooms (Info, Warning, Emergency)"
      />

      <div className="page-content">
        <div className="alerts-layout">
          {/* Send Alert Section */}
          <div className="card send-alert-card">
            <div className="card-header">
              <h2><Volume2 size={20} /> Send Alert</h2>
            </div>

            <form onSubmit={handleSendAlert}>
              <div className="alert-type-selector">
                <button
                  type="button"
                  className={`type-btn emergency ${alertType === 'emergency' ? 'active' : ''}`}
                  onClick={() => setAlertType('emergency')}
                >
                  <AlertTriangle size={18} />
                  Emergency
                </button>
                <button
                  type="button"
                  className={`type-btn warning ${alertType === 'warning' ? 'active' : ''}`}
                  onClick={() => setAlertType('warning')}
                >
                  <Bell size={18} />
                  Warning
                </button>
                <button
                  type="button"
                  className={`type-btn info ${alertType === 'info' ? 'active' : ''}`}
                  onClick={() => setAlertType('info')}
                >
                  <Radio size={18} />
                  Info
                </button>
              </div>

              <div className="input-group mt-lg">
                <label>Alert Message</label>
                <textarea
                  className="input alert-textarea"
                  placeholder="Enter your alert message..."
                  value={alertMessage}
                  onChange={(e) => setAlertMessage(e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <div className="alert-preview">
                <span className="preview-label">Preview:</span>
                <div className={`preview-box ${alertType}`}>
                  {alertMessage || 'Your message will appear here...'}
                </div>
              </div>

              <button
                type="submit"
                className={`btn btn-${alertType === 'emergency' ? 'danger' : alertType === 'warning' ? 'warning' : 'primary'} btn-full`}
                disabled={sending || !alertMessage.trim()}
              >
                {sending ? (
                  <>Sending...</>
                ) : (
                  <>
                    <Send size={18} />
                    Broadcast to All Users
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Alert History */}
          <div className="card alert-history-card">
            <div className="card-header">
              <h2><Clock size={20} /> Alert History</h2>
              <span className="badge">{alertHistory.length} alerts</span>
            </div>

            <div className="history-list">
              {alertHistory.map(alert => {
                const Icon = getAlertIcon(alert.type);
                return (
                  <div key={alert.id} className={`history-item ${alert.type}`}>
                    <div className="history-icon">
                      <Icon size={20} />
                    </div>
                    <div className="history-content">
                      <div className="history-header">
                        <span className={`type-badge ${alert.type}`}>
                          {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}
                        </span>
                        <span className="time">
                          <Clock size={12} />
                          {formatTime(alert.sentAt)}
                        </span>
                      </div>
                      <p className="history-message">{alert.message}</p>
                      <div className="history-meta">
                        <span>Sent by {alert.sentBy}</span>
                        <span>•</span>
                        <span>{alert.recipients} recipients</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .alerts-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--spacing-lg);
        }

        @media (max-width: 1200px) {
          .alerts-layout {
            grid-template-columns: 1fr;
          }
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--spacing-lg);
        }

        .card-header h2 {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          font-size: var(--font-size-lg);
          font-weight: 600;
          margin: 0;
        }

        .alert-type-selector {
          display: flex;
          gap: var(--spacing-sm);
        }

        .type-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--spacing-sm);
          padding: var(--spacing-md);
          background: var(--bg-input);
          border: 2px solid var(--border-color);
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          font-family: var(--font-family);
          font-size: var(--font-size-sm);
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .type-btn.emergency:hover,
        .type-btn.emergency.active {
          border-color: var(--danger);
          background: rgba(239, 68, 68, 0.1);
          color: var(--danger);
        }

        .type-btn.warning:hover,
        .type-btn.warning.active {
          border-color: var(--warning);
          background: rgba(251, 191, 36, 0.1);
          color: var(--warning);
        }

        .type-btn.info:hover,
        .type-btn.info.active {
          border-color: var(--info);
          background: rgba(56, 189, 248, 0.1);
          color: var(--info);
        }

        .alert-textarea {
          width: 100%;
          resize: vertical;
          min-height: 100px;
        }

        .alert-preview {
          margin: var(--spacing-lg) 0;
        }

        .preview-label {
          font-size: var(--font-size-sm);
          color: var(--text-muted);
          display: block;
          margin-bottom: var(--spacing-sm);
        }

        .preview-box {
          padding: var(--spacing-md);
          border-radius: var(--radius-md);
          font-size: var(--font-size-sm);
          border-left: 4px solid;
        }

        .preview-box.emergency {
          background: rgba(239, 68, 68, 0.1);
          border-color: var(--danger);
          color: var(--danger);
        }

        .preview-box.warning {
          background: rgba(251, 191, 36, 0.1);
          border-color: var(--warning);
          color: var(--warning);
        }

        .preview-box.info {
          background: rgba(56, 189, 248, 0.1);
          border-color: var(--info);
          color: var(--info);
        }

        .btn-full {
          width: 100%;
          padding: var(--spacing-md);
        }

        .btn-warning {
          background: linear-gradient(135deg, var(--warning) 0%, #D97706 100%);
          color: black;
        }

        .btn-warning:hover {
          background: linear-gradient(135deg, #FCD34D 0%, var(--warning) 100%);
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-md);
          max-height: 500px;
          overflow-y: auto;
        }

        .history-item {
          display: flex;
          gap: var(--spacing-md);
          padding: var(--spacing-md);
          background: var(--bg-input);
          border-radius: var(--radius-md);
          border-left: 3px solid;
        }

        .history-item.emergency {
          border-color: var(--danger);
        }

        .history-item.warning {
          border-color: var(--warning);
        }

        .history-item.info {
          border-color: var(--info);
        }

        .history-icon {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .history-item.emergency .history-icon {
          background: rgba(239, 68, 68, 0.2);
          color: var(--danger);
        }

        .history-item.warning .history-icon {
          background: rgba(251, 191, 36, 0.2);
          color: var(--warning);
        }

        .history-item.info .history-icon {
          background: rgba(56, 189, 248, 0.2);
          color: var(--info);
        }

        .history-content {
          flex: 1;
          min-width: 0;
        }

        .history-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--spacing-sm);
        }

        .type-badge {
          font-size: var(--font-size-xs);
          font-weight: 600;
          padding: 2px 8px;
          border-radius: var(--radius-full);
          text-transform: uppercase;
        }

        .type-badge.emergency {
          background: rgba(239, 68, 68, 0.2);
          color: var(--danger);
        }

        .type-badge.warning {
          background: rgba(251, 191, 36, 0.2);
          color: var(--warning);
        }

        .type-badge.info {
          background: rgba(56, 189, 248, 0.2);
          color: var(--info);
        }

        .history-header .time {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: var(--font-size-xs);
          color: var(--text-muted);
        }

        .history-message {
          margin: 0 0 var(--spacing-sm) 0;
          color: var(--text-primary);
          font-size: var(--font-size-sm);
        }

        .history-meta {
          display: flex;
          gap: var(--spacing-sm);
          font-size: var(--font-size-xs);
          color: var(--text-muted);
        }
      `}</style>
    </>
  );
};

export default Alerts;
