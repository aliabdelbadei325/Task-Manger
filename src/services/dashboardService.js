import api from './api';

const dashboardService = {
    // User-specific endpoints
    async getMyStats(workspaceId) {
        return api.get(`/dashboard/my-stats${workspaceId ? `?workspaceId=${workspaceId}` : ''}`);
    },

    async getMyTasks(workspaceId, status, limit) {
        const params = new URLSearchParams();
        if (workspaceId) params.append('workspaceId', workspaceId);
        if (status) params.append('status', status);
        if (limit) params.append('limit', limit);
        return api.get(`/dashboard/my-tasks${params.toString() ? `?${params.toString()}` : ''}`);
    },

    // Manager-only endpoints
    async getStats(workspaceId) {
        return api.get(`/dashboard/stats${workspaceId ? `?workspaceId=${workspaceId}` : ''}`);
    },

    async getRecentTasks(workspaceId) {
        return api.get(`/dashboard/recent-tasks${workspaceId ? `?workspaceId=${workspaceId}` : ''}`);
    },

    async getProjectProgress(workspaceId) {
        return api.get(`/dashboard/project-progress${workspaceId ? `?workspaceId=${workspaceId}` : ''}`);
    },

    async getActivities(workspaceId) {
        return api.get(`/dashboard/activities${workspaceId ? `?workspaceId=${workspaceId}` : ''}`);
    }
};

export default dashboardService;
