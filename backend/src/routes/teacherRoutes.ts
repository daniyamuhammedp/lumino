import { Router } from 'express';
import { getStudents, createTaskForStudent, getCreatedTasks, getStudentDetailed } from '../controllers/teacherController';
import { authenticate, authorize } from '../middlewares/authMiddleware';

const router = Router();

// Protect routes: Teachers and Admins only
router.use(authenticate, authorize(['TEACHER', 'ADMIN']));

router.get('/students', getStudents);
router.get('/students/:id', getStudentDetailed);
router.get('/tasks', getCreatedTasks);
router.post('/tasks/create', createTaskForStudent);

export default router;
