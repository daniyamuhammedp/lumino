import { Router } from 'express';
import { getEvents, createEvent, deleteEvent } from '../controllers/eventController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getEvents);
router.post('/', createEvent);
router.delete('/:id', deleteEvent);

export default router;
