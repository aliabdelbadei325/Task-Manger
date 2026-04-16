import api from './api';

const userService = {
    // Get all users
    async getUsers(filters = {}) {
        const params = new URLSearchParams(filters).toString();
        return api.get(`/users${params ? `?${params}` : ''}`);
    },

    // Get single user
    async getUser(userId) {
        return api.get(`/users/${userId}`);
    },

    // Update profile
    async updateProfile(formData) {
        return api.put('/auth/profile', formData);
    },

    // Change password
    async updatePassword(passwordData) {
        return api.put('/auth/password', passwordData);
    },

    // Delete account
    async deleteAccount() {
        return api.delete('/auth/account');
    }
};

export default userService;
