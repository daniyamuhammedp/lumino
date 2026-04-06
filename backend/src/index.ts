import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import userRoutes from './routes/userRoutes';
import taskRoutes from './routes/taskRoutes';
import goalRoutes from './routes/goalRoutes';
import focusSessionRoutes from './routes/focusSessionRoutes';
import eventRoutes from './routes/eventRoutes';
import adminRoutes from './routes/adminRoutes';
import teacherRoutes from './routes/teacherRoutes';
import dailyActivityRoutes from './routes/dailyActivityRoutes';
import subjectRoutes from './routes/subjectRoutes';
import submissionRoutes from './routes/submissionRoutes';
import attendanceRoutes from './routes/attendanceRoutes';
import { logger } from './middlewares/logger';
import { connectDB } from './config/prisma';

dotenv.config();
connectDB();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(logger);
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/focus-sessions', focusSessionRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/daily-activities', dailyActivityRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/attendance', attendanceRoutes);

app.get('/', (req, res) => {
    res.send('Student Productivity Tool Backend API');
});

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port} (v2 - No Auth on mark-manual)`);
});
