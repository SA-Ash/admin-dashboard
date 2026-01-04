import { useState, useEffect } from 'react';
import {
    Plus,
    Search,
    MoreVertical,
    Shield,
    ShieldOff,
    Key,
    UserX,
    X,
    Loader2
} from 'lucide-react';
import Header from '../components/Layout/Header';
import {
    getUsers,
    createUser,
    deactivateUser,
    resetPassword,
    setAdmin,
    formatUserId,
    getAvatarInitials
} from '../api/matrixApi';
import { toast } from 'sonner';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showDeactivateModal, setShowDeactivateModal] = useState(false);
    const [userToDeactivate, setUserToDeactivate] = useState(null);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    // Create user form state
    const [newUser, setNewUser] = useState({
        username: '',
        password: '',
        displayName: '',
        isAdmin: false
    });

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await getUsers(0, 100);
            setUsers(data.users);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            await createUser(
                newUser.username,
                newUser.password,
                newUser.displayName,
                newUser.isAdmin
            );
            setShowCreateModal(false);
            setNewUser({ username: '', password: '', displayName: '', isAdmin: false });
            fetchUsers();
        } catch (error) {
            toast.error('Failed to create user: ' + error.message);
        } finally {
            setActionLoading(false);
        }
    };

    const openDeactivateModal = (userId) => {
        setUserToDeactivate(userId);
        setShowDeactivateModal(true);
    };

    const closeDeactivateModal = () => {
        setShowDeactivateModal(false);
        setUserToDeactivate(null);
    };

    const confirmDeactivate = async () => {
        if (!userToDeactivate) return;

        setActionLoading(true);
        try {
            await deactivateUser(userToDeactivate);
            toast.success(`${formatUserId(userToDeactivate)} has been deactivated`);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to deactivate: ' + error.message);
        } finally {
            setActionLoading(false);
            closeDeactivateModal();
        }
    };

    const handleToggleAdmin = async (userId, currentAdmin) => {
        setActionLoading(true);
        try {
            await setAdmin(userId, !currentAdmin);
            fetchUsers();
        } catch (error) {
            toast.error('Failed to update admin status: ' + error.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleResetPassword = async (userId, passwordValue) => {
        if (!passwordValue) return false;

        setActionLoading(true);
        try {
            await resetPassword(userId, passwordValue);
            toast.success('Password reset successfully');
            return true;
        } catch (error) {
            toast.error('Failed to reset password: ' + error.message);
            return false;
        } finally {
            setActionLoading(false);
        }
    };

    const openPasswordModal = (user) => {
        setSelectedUser(user);
        setOldPassword('');
        setNewPassword('');
        setShowPasswordModal(true);
    };

    const closePasswordModal = () => {
        setShowPasswordModal(false);
        setSelectedUser(null);
        setOldPassword('');
        setNewPassword('');
    };

    const handleSort = (key) => {
        setSortConfig((prev) => {
            const direction = prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc';
            return { key, direction };
        });
    };

    const handleSubmitPasswordChange = async (e) => {
        e.preventDefault();
        if (!oldPassword || !newPassword) {
            toast.error('Please enter both old and new passwords.');
            return;
        }

        if (oldPassword === newPassword) {
            toast.error('New password must be different from the old password.');
            return;
        }

        if (!selectedUser) return;

        const success = await handleResetPassword(selectedUser.name, newPassword);
        if (success) {
            closePasswordModal();
        }
    };

    const filteredUsers = (users || []).filter(user => {
        const query = searchQuery.toLowerCase();
        return (
            user.name.toLowerCase().includes(query) ||
            (user.displayname && user.displayname.toLowerCase().includes(query))
        );
    });

    const sortedUsers = [...filteredUsers];
    if (sortConfig.key) {
        sortedUsers.sort((a, b) => {
            const multiplier = sortConfig.direction === 'asc' ? 1 : -1;
            const getValue = (user) => {
                switch (sortConfig.key) {
                    case 'user':
                        return (user.displayname || formatUserId(user.name) || '').toLowerCase();
                    case 'userId':
                        return (user.name || '').toLowerCase();
                    case 'created':
                        return user.creation_ts || 0;
                    default:
                        return '';
                }
            };

            const aValue = getValue(a);
            const bValue = getValue(b);

            if (typeof aValue === 'number' && typeof bValue === 'number') {
                return multiplier * (aValue - bValue);
            }

            return multiplier * aValue.localeCompare(bValue);
        });
    }

    return (
        <>
            <Header
                title="User Management"
                subtitle="Create, edit, and manage Matrix users"
                onRefresh={fetchUsers}
            />

            <div className="page-content">
                {/* Toolbar */}
                <div className="toolbar">
                    <div className="search-box">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                        <Plus size={18} />
                        Create User
                    </button>
                </div>

                {/* Users Table */}
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>
                                    <button type="button" className="table-sort-btn" onClick={() => handleSort('user')}>
                                        User
                                        {sortConfig.key === 'user' && (
                                            <span className="sort-indicator">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                                        )}
                                    </button>
                                </th>
                                <th>
                                    <button type="button" className="table-sort-btn" onClick={() => handleSort('userId')}>
                                        User ID
                                        {sortConfig.key === 'userId' && (
                                            <span className="sort-indicator">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                                        )}
                                    </button>
                                </th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>
                                    <button type="button" className="table-sort-btn" onClick={() => handleSort('created')}>
                                        Created
                                        {sortConfig.key === 'created' && (
                                            <span className="sort-indicator">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                                        )}
                                    </button>
                                </th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center">
                                        <Loader2 size={24} className="animate-spin" style={{ margin: '20px auto' }} />
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center text-muted">
                                        No users found
                                    </td>
                                </tr>
                            ) : (
                                sortedUsers.map(user => (
                                    <tr key={user.name}>
                                        <td>
                                            <div className="user-cell">
                                                <div className="avatar">
                                                    {getAvatarInitials(user.displayname, user.name)}
                                                </div>
                                                <span>{user.displayname || formatUserId(user.name)}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <code>{user.name}</code>
                                        </td>
                                        <td>
                                            {user.admin ? (
                                                <span className="badge badge-admin">Admin</span>
                                            ) : (
                                                <span className="badge">User</span>
                                            )}

            {showDeactivateModal && (
                <div className="modal-overlay" onClick={closeDeactivateModal}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Deactivate User</h2>
                            <button className="btn btn-icon btn-secondary" onClick={closeDeactivateModal}>
                                <X size={18} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>
                                Are you sure you want to deactivate{' '}
                                <strong>{formatUserId(userToDeactivate || '')}</strong>? They will lose access
                                until reactivated.
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={closeDeactivateModal}>
                                Cancel
                            </button>
                            <button type="button" className="btn btn-danger" onClick={confirmDeactivate} disabled={actionLoading}>
                                {actionLoading ? <Loader2 size={18} className="animate-spin" /> : 'Deactivate'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
                                        </td>
                                        <td>
                                            {user.deactivated ? (
                                                <span className="badge badge-offline">Deactivated</span>
                                            ) : (
                                                <span className="badge badge-online">Active</span>
                                            )}
                                        </td>
                                        <td>
                                            {user.creation_ts ? new Date(user.creation_ts * 1000).toLocaleDateString() : 'N/A'}
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="btn btn-icon btn-secondary"
                                                    onClick={() => handleToggleAdmin(user.name, user.admin)}
                                                    title={user.admin ? 'Remove Admin' : 'Make Admin'}
                                                    disabled={actionLoading}
                                                >
                                                    {user.admin ? <ShieldOff size={16} /> : <Shield size={16} />}
                                                </button>
                                                <button
                                                    className="btn btn-icon btn-secondary"
                                                    onClick={() => openPasswordModal(user)}
                                                    title="Reset Password"
                                                    disabled={actionLoading}
                                                >
                                                    <Key size={16} />
                                                </button>
                                                <button
                                                    className="btn btn-icon btn-danger"
                                                    onClick={() => openDeactivateModal(user.name)}
                                                    title="Deactivate"
                                                    disabled={actionLoading || user.deactivated}
                                                >
                                                    <UserX size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create User Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Create New User</h2>
                            <button className="btn btn-icon btn-secondary" onClick={() => setShowCreateModal(false)}>
                                <X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateUser}>
                            <div className="modal-body">
                                <div className="input-group">
                                    <label>Username</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="username"
                                        value={newUser.username}
                                        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="input-group mt-md">
                                    <label>Display Name</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="John Doe"
                                        value={newUser.displayName}
                                        onChange={(e) => setNewUser({ ...newUser, displayName: e.target.value })}
                                    />
                                </div>
                                <div className="input-group mt-md">
                                    <label>Password</label>
                                    <input
                                        type="password"
                                        className="input"
                                        placeholder="Enter password"
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="checkbox-group mt-md">
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={newUser.isAdmin}
                                            onChange={(e) => setNewUser({ ...newUser, isAdmin: e.target.checked })}
                                        />
                                        <span>Make administrator</span>
                                    </label>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                                    {actionLoading ? <Loader2 size={18} className="animate-spin" /> : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showPasswordModal && selectedUser && (
                <div className="modal-overlay" onClick={closePasswordModal}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Reset Password</h2>
                            <button className="btn btn-icon btn-secondary" onClick={closePasswordModal}>
                                <X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmitPasswordChange}>
                            <div className="modal-body">
                                <p className="text-muted">
                                    Updating password for <strong>{selectedUser.displayname || formatUserId(selectedUser.name)}</strong>
                                </p>
                                <div className="input-group mt-md">
                                    <label>Old Password</label>
                                    <input
                                        type="password"
                                        className="input"
                                        placeholder="Enter current password"
                                        value={oldPassword}
                                        onChange={(e) => setOldPassword(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="input-group mt-md">
                                    <label>New Password</label>
                                    <input
                                        type="password"
                                        className="input"
                                        placeholder="Enter new password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={closePasswordModal}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                                    {actionLoading ? <Loader2 size={18} className="animate-spin" /> : 'Update Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
        .toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--spacing-lg);
          gap: var(--spacing-md);
        }

        .toolbar .search-box {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          padding: var(--spacing-sm) var(--spacing-md);
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          flex: 1;
          max-width: 400px;
        }

        .toolbar .search-box svg {
          color: var(--text-muted);
        }

        .toolbar .search-box input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: var(--text-primary);
          font-family: var(--font-family);
        }

        .user-cell {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
        }

        .table code {
          background: var(--bg-input);
          padding: 2px 6px;

.table code {
  background: var(--bg-input);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-xs);
  color: var(--primary-light);
}

.action-buttons {
  display: flex;
  gap: var(--spacing-xs);
}

.checkbox-group label {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: pointer;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}
          accent-color: var(--primary);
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

export default Users;
