// API Configuration
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios-like fetch wrapper
const api = {
    baseURL: API_URL,

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const token = localStorage.getItem('token');

        const isFormData = options.body instanceof FormData;

        const config = {
            headers: {
                ...(!isFormData && { 'Content-Type': 'application/json' }),
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers
            },
            credentials: 'include',
            ...options
        };

        if (options.body && !isFormData && typeof options.body === 'object') {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw { response, data, status: response.status };
            }

            return data;
        } catch (error) {
            if (error.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
            throw error;
        }
    },

    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },

    post(endpoint, data) {
        return this.request(endpoint, { method: 'POST', body: data });
    },

    put(endpoint, data) {
        return this.request(endpoint, { method: 'PUT', body: data });
    },

    patch(endpoint, data) {
        return this.request(endpoint, { method: 'PATCH', body: data });
    },

    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};

export default api;
