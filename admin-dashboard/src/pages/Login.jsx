import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMatrixServer } from '../api/matrixApi';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(username, password);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div className="logo">
                        <Shield size={40} />
                    </div>
                    <h1>JJAWAN Admin</h1>
                    <p>Sign in to manage your Matrix server</p>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input
                            id="username"
                            type="text"
                            className="input"
                            placeholder="admin"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <div className="password-input">
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                className="input"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Signing in...
                            </>
                        ) : (
                            'Sign In'
                        )}
                    </button>

                    <div className="server-info">
                        <span>Connecting to:</span>
                        <code>{getMatrixServer()}</code>
                    </div>
                </form>
            </div>

            <style>{`
                .error-message {
                padding: var(--spacing-md);
                background: rgba(239, 68, 68, 0.1);
                border: 1px solid var(--danger);
                border-radius: var(--radius-md);
                color: var(--danger);
                font-size: var(--font-size-sm);
                text-align: center;
                }

                .password-input {
                position: relative;
                }

                .password-input .input {
                width: 100%;
                padding-right: 44px;
                }

                .password-toggle {
                position: absolute;
                right: 8px;
                top: 50%;
                transform: translateY(-50%);
                background: transparent;
                border: none;
                color: var(--text-muted);
                cursor: pointer;
                padding: 4px;
                display: flex;
                align-items: center;
                justify-content: center;
                }

                .password-toggle:hover {
                color: var(--text-primary);
                }

                .server-info {
                text-align: center;
                font-size: var(--font-size-xs);
                color: var(--text-muted);
                display: flex;
                flex-direction: column;
                gap: var(--spacing-xs);
                }

                .server-info code {
                background: var(--bg-input);
                padding: var(--spacing-xs) var(--spacing-sm);
                border-radius: var(--radius-sm);
                color: var(--primary-light);
                }

                .animate-spin {
                animation: spin 1s linear infinite;
                }

                @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default Login;
