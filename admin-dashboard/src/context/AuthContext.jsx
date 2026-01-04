import { createContext, useContext, useState, useEffect } from 'react';
import { isAuthenticated, getStoredAuth, logout as apiLogout, login as apiLogin } from '../api/matrixApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for existing session
        if (isAuthenticated()) {
            const { userId } = getStoredAuth();
            setUser({ userId });
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        const response = await apiLogin(username, password);
        setUser({ userId: response.user_id });
        return response;
    };

    const logout = async () => {
        await apiLogout();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
