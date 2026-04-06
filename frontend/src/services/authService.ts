import api from '../api/axios';

interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: string;
}

interface AnthResponse {
    token: string;
    user: User;
}

export const authService = {
    login: async (credentials: any) => {
        const response = await api.post<AnthResponse>('/users/login', credentials);
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data;
    },

    register: async (userData: any) => {
        const response = await api.post('/users/register', userData);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        if (userStr) return JSON.parse(userStr);
        return null;
    }
};
