import api from './api';

const taskService = {
    // Get all tasks
    async getTasks(filters = {}) {
        const params = new URLSearchParams(filters).toString();
        return api.get(`/tasks${params ? `?${params}` : ''}`);
    },

    // Get single task
    async getTask(taskId) {
        return api.get(`/tasks/${taskId}`);
    },

    // Create task
    async createTask(taskData) {
        return api.post('/tasks', taskData);
    },

    // Update task
    async updateTask(taskId, updates) {
        return api.put(`/tasks/${taskId}`, updates);
    },

    // Delete task
    async deleteTask(taskId) {
        return api.delete(`/tasks/${taskId}`);
    },

    // Update task status
    async updateStatus(taskId, status) {
        return api.patch(`/tasks/${taskId}/status`, { status });
    },

    // Add comment
    async addComment(taskId, text) {
        return api.post(`/tasks/${taskId}/comments`, { text });
    },

    // Get all workspace files
    async getFiles(workspaceId) {
        return api.get(`/tasks/files${workspaceId ? `?workspaceId=${workspaceId}` : ''}`);
    },

    // Add attachment
    async addAttachment(taskId, formData) {
        return api.post(`/tasks/${taskId}/attachments`, formData);
    },

    // Delete attachment
    async deleteAttachment(taskId, attachmentId) {
        return api.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
    },

    // General Workspace Files
    async uploadGeneralFile(formData) {
        return api.post('/files', formData);
    },

    async deleteGeneralFile(fileId) {
        return api.delete(`/files/${fileId}`);
    },

    // Subtasks
    async addSubtask(taskId, title) {
        return api.post(`/tasks/${taskId}/subtasks`, { title });
    },

    async toggleSubtask(taskId, subtaskId) {
        return api.patch(`/tasks/${taskId}/subtasks/${subtaskId}`);
    },

    async deleteSubtask(taskId, subtaskId) {
        return api.delete(`/tasks/${taskId}/subtasks/${subtaskId}`);
    }
};

export default taskService;
