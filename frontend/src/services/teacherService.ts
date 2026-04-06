import api from '../api/axios';

export const teacherService = {
    getStudents: async () => {
        const response = await api.get('/teacher/students');
        return response.data;
    },
    getStudentDetails: async (id: string) => {
        const response = await api.get(`/teacher/students/${id}`);
        return response.data;
    },
    getTasks: async () => {
        const response = await api.get('/teacher/tasks');
        return response.data;
    },
    createTask: async (taskData: any) => {
        const response = await api.post('/teacher/tasks/create', taskData);
        return response.data;
    },
    getSubmissions: async () => {
        const response = await api.get('/submissions/teacher');
        return response.data;
    },
    gradeSubmission: async (id: string, gradeData: any) => {
        const response = await api.put(`/submissions/${id}/grade`, gradeData);
        return response.data;
    }
};
