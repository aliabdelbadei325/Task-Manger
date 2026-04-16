import api from './api';

const workspaceService = {
    // Get all workspaces for current user
    async getWorkspaces() {
        return api.get('/workspaces');
    },

    // Create a new workspace
    async createWorkspace(workspaceData) {
        return api.post('/workspaces', workspaceData);
    },

    // Add a member to a workspace
    async addMember(workspaceId, memberData) {
        return api.post(`/workspaces/${workspaceId}/members`, memberData);
    },

    // Remove a member from workspace
    async removeMember(workspaceId, memberId) {
        return api.delete(`/workspaces/${workspaceId}/members/${memberId}`);
    },

    // Update member role
    async updateMemberRole(workspaceId, memberId, role) {
        return api.patch(`/workspaces/${workspaceId}/members/${memberId}`, { role });
    },

    // Update a workspace
    async updateWorkspace(workspaceId, workspaceData) {
        return api.put(`/workspaces/${workspaceId}`, workspaceData);
    },

    // Delete a workspace
    async deleteWorkspace(workspaceId) {
        return api.delete(`/workspaces/${workspaceId}`);
    }
};

export default workspaceService;
