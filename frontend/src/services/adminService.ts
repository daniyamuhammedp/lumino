import api from '../api/axios';

export const adminService = {
    getUsers: async () => {
        const response = await api.get('/admin/users');
        return response.data;
    },
    deleteUser: async (id: string) => {
        const response = await api.delete(`/admin/users/${id}`);
        return response.data;
    },
    createUser: async (userData: any) => {
        const response = await api.post('/admin/users', userData);
        return response.data;
    }
};
