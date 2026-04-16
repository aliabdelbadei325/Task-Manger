import api from './api';

const authService = {
    // Register new user
    async register(userData) {
        return api.post('/auth/register', userData);
    },

    // Login user
    async login(email, password) {
        const data = await api.post('/auth/login', { email, password });
        if (data.token) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
        }
        return data;
    },

    // Logout user
    async logout() {
        await api.post('/auth/logout');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    // Get current user
    async getMe() {
        return api.get('/auth/me');
    },

    // Update profile
    async updateProfile(profileData) {
        return api.put('/auth/profile', profileData);
    },

    // Change password
    async changePassword(currentPassword, newPassword) {
        return api.put('/auth/password', { currentPassword, newPassword });
    },

    // Check if user is authenticated
    isAuthenticated() {
        return !!localStorage.getItem('token');
    },

    // Get stored user
    getStoredUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }
};

export default authService;
