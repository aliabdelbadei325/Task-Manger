import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import workspaceService from '../services/workspaceService';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(authService.getStoredUser());
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [activeWorkspace, setActiveWorkspace] = useState(() => {
        const saved = localStorage.getItem('activeWorkspace');
        return saved ? JSON.parse(saved) : null;
    });
    const [workspaces, setWorkspaces] = useState([]);

    useEffect(() => {
        const checkAuth = async () => {
            if (token) {
                try {
                    const data = await authService.getMe();
                    setUser(data.user);
                    localStorage.setItem('user', JSON.stringify(data.user));

                    // Fetch workspaces and set default if none active
                    const wsRes = await workspaceService.getWorkspaces();
                    if (wsRes.success) {
                        setWorkspaces(wsRes.workspaces);
                        if (!activeWorkspace && wsRes.workspaces.length > 0) {
                            handleSetActiveWorkspace(wsRes.workspaces[0]);
                        }
                    }
                } catch (error) {
                    console.error('Auth verification failed:', error);
                    logout();
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, [token]);

    const login = async (email, password) => {
        try {
            const data = await authService.login(email, password);
            setUser(data.user);
            setToken(data.token);
            return data;
        } catch (error) {
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            return await authService.register(userData);
        } catch (error) {
            throw error;
        }
    };

    const logout = async () => {
        try {
            await authService.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setUser(null);
            setToken(null);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    };

    const handleSetActiveWorkspace = (workspace) => {
        setActiveWorkspace(workspace);
        if (workspace) {
            localStorage.setItem('activeWorkspace', JSON.stringify(workspace));
        } else {
            localStorage.removeItem('activeWorkspace');
        }
    };

    const value = {
        user,
        token,
        loading,
        workspaces,
        activeWorkspace,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateUser: (updatedUser) => {
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
        },
        setActiveWorkspace: handleSetActiveWorkspace,
        refreshWorkspaces: async () => {
            const res = await workspaceService.getWorkspaces();
            if (res.success) setWorkspaces(res.workspaces);
        }
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
