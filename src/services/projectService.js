import api from './api';

const projectService = {
    // Get all projects
    async getProjects(workspaceId) {
        return api.get(`/projects${workspaceId ? `?workspaceId=${workspaceId}` : ''}`);
    },

    // Get single project
    async getProject(projectId) {
        return api.get(`/projects/${projectId}`);
    },

    // Create project
    async createProject(projectData) {
        return api.post('/projects', projectData);
    },

    // Update project
    async updateProject(projectId, updates) {
        return api.put(`/projects/${projectId}`, updates);
    },

    // Delete project
    async deleteProject(projectId) {
        return api.delete(`/projects/${projectId}`);
    },

    // Add member
    async addMember(projectId, userId, role = 'member') {
        return api.post(`/projects/${projectId}/members`, { userId, role });
    },

    // Remove member
    async removeMember(projectId, userId) {
        return api.delete(`/projects/${projectId}/members/${userId}`);
    }
};

export default projectService;
