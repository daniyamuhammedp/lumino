import api from '../api/axios';

export const studentService = {
    // Tasks
    getTasks: async () => {
        const response = await api.get('/tasks');
        return response.data;
    },
    createTask: async (taskData: any) => {
        const response = await api.post('/tasks', taskData);
        return response.data;
    },
    updateTask: async (id: string, taskData: any) => {
        const response = await api.put(`/tasks/${id}`, taskData);
        return response.data;
    },
    deleteTask: async (id: string) => {
        const response = await api.delete(`/tasks/${id}`);
        return response.data;
    },

    // Goals
    getGoals: async () => {
        const response = await api.get('/goals');
        return response.data;
    },
    createGoal: async (goalData: any) => {
        const response = await api.post('/goals', goalData);
        return response.data;
    },
    deleteGoal: async (id: string) => {
        const response = await api.delete(`/goals/${id}`);
        return response.data;
    },

    // Focus Sessions
    getSessions: async () => {
        const response = await api.get('/focus-sessions');
        return response.data;
    },
    logSession: async (sessionData: any) => {
        const response = await api.post('/focus-sessions', sessionData);
        return response.data;
    },
    updateSession: async (id: string, sessionData: any) => {
        const response = await api.put(`/focus-sessions/${id}`, sessionData);
        return response.data;
    },

    // Events
    getEvents: async () => {
        const response = await api.get('/events');
        return response.data;
    },
    createEvent: async (eventData: any) => {
        const response = await api.post('/events', eventData);
        return response.data;
    },
    deleteEvent: async (id: string) => {
        const response = await api.delete(`/events/${id}`);
        return response.data;
    },

    // Daily Activities
    getDailyActivities: async () => {
        const response = await api.get('/daily-activities');
        return response.data;
    },
    createDailyActivity: async (activityData: any) => {
        const response = await api.post('/daily-activities', activityData);
        return response.data;
    },
    deleteDailyActivity: async (id: string) => {
        const response = await api.delete(`/daily-activities/${id}`);
        return response.data;
    },

    // Task Submission (extending existing task logic)
    submitTask: async (id: string) => {
        const response = await api.put(`/tasks/${id}`, { status: 'SUBMITTED' });
        return response.data;
    },
    uploadSubmission: async (formData: FormData) => {
        const response = await api.post('/submissions/submit', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
    getGrades: async () => {
        const response = await api.get('/submissions/student/grades');
        return response.data;
    }
};
