import { Router } from 'express';
import { createSession, getActiveSessions, checkIn, getSessionRecords, getHistory, getMyHistory, markManual, getSessionsList } from '../controllers/attendanceController';
import { authenticate, authorize } from '../middlewares/authMiddleware';

const router = Router();

// Student-specific routes
router.get('/active', authenticate, getActiveSessions);
router.post('/check-in', authenticate, checkIn);
router.get('/my-history', authenticate, getMyHistory);

// Shared routes (No extra role authorization needed here as controller handles it)
router.post('/mark-manual', authenticate, markManual);
router.get('/sessions-list', authenticate, getSessionsList);

// Teacher/Admin-only routes
router.post('/create', authenticate, authorize(['TEACHER', 'ADMIN']), createSession);
router.get('/history', authenticate, authorize(['TEACHER', 'ADMIN']), getHistory);
router.get('/records/:sessionId', authenticate, authorize(['TEACHER', 'ADMIN']), getSessionRecords);

export default router;
