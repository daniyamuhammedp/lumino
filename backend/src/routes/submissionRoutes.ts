import { Router } from 'express';
import { submitTask, getSubmissionsForTeacher, gradeSubmission, getStudentGrades } from '../controllers/submissionController';
import { authenticate, authorize } from '../middlewares/authMiddleware';
import { upload } from '../middlewares/uploadMiddleware';

const router = Router();

router.use(authenticate);

// Students can submit tasks with file upload and view their grades
router.post('/submit', authorize(['STUDENT']), upload.single('file'), submitTask);
router.get('/student/grades', authorize(['STUDENT']), getStudentGrades);

// Teachers can view and grade submissions
router.get('/teacher', authorize(['TEACHER']), getSubmissionsForTeacher);
router.put('/:id/grade', authorize(['TEACHER']), gradeSubmission);

export default router;
