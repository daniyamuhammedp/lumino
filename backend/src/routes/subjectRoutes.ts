import { Router } from 'express';
import { getSubjects, createSubject, deleteSubject } from '../controllers/subjectController';
import { authenticate, authorize } from '../middlewares/authMiddleware';

const router = Router();

// Publicly viewable by all authenticated users
router.get('/', authenticate, getSubjects);

// Only Admins or Teachers can create/delete subjects
router.post('/', authenticate, authorize(['ADMIN', 'TEACHER']), createSubject);
router.delete('/:id', authenticate, authorize(['ADMIN', 'TEACHER']), deleteSubject);

export default router;
