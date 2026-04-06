import { Router } from 'express';
import {
    getDailyActivities,
    createDailyActivity,
    updateDailyActivity,
    deleteDailyActivity
} from '../controllers/dailyActivityController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getDailyActivities);
router.post('/', createDailyActivity);
router.put('/:id', updateDailyActivity);
router.delete('/:id', deleteDailyActivity);

export default router;
