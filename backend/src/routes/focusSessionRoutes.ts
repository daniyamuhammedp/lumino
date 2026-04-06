import { Router } from 'express';
import { getSessions, logSession, updateFocusSession } from '../controllers/focusSessionController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getSessions);
router.post('/', logSession);
router.put('/:id', updateFocusSession);

export default router;
