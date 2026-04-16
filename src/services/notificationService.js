import api from './api';

const notificationService = {
    getNotifications: async () => {
        return api.get('/notifications');
    },
    markAsRead: async (notificationId) => {
        return api.patch(`/notifications/${notificationId}/read`);
    },
    // Send notification (Manager only)
    sendNotification: async (data) => {
        return api.post('/notifications/send', data);
    },
    markAllAsRead: async () => {
        return api.patch('/notifications/read-all');
    }
};

export default notificationService;
