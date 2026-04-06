import api from '../api/axios';

export const attendanceService = {
    // Student
    getActiveSessions: async () => {
        const response = await api.get('/attendance/active');
        return response.data;
    },
    checkIn: async (sessionId: string, code: string) => {
        const response = await api.post('/attendance/check-in', { sessionId, code });
        return response.data;
    },
    getMyHistory: async (month?: number, year?: number) => {
        const response = await api.get('/attendance/my-history', { params: { month, year } });
        return response.data;
    },
    getSessionsList: async (month?: number, year?: number) => {
        const response = await api.get('/attendance/sessions-list', { params: { month, year } });
        return response.data;
    },

    // Teacher
    createSession: async (subjectId: string, durationMinutes: number) => {
        const response = await api.post('/attendance/create', { subjectId, durationMinutes });
        return response.data;
    },
    getSessionRecords: async (sessionId: string) => {
        const response = await api.get(`/attendance/records/${sessionId}`);
        return response.data;
    },
    getHistory: async (month?: number, year?: number) => {
        const response = await api.get('/attendance/history', { params: { month, year } });
        return response.data;
    },
    markManual: async (studentId: string, sessionId: string, status: string, timestamp?: string) => {
        const response = await api.post('/attendance/mark-manual', { studentId, sessionId, status, timestamp });
        return response.data;
    }
};
