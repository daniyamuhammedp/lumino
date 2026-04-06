import { Router } from 'express';
import { getAllUsers, deleteUser, createUser } from '../controllers/adminController';
import { authenticate, authorize } from '../middlewares/authMiddleware';

const router = Router();

// Protect routes with authentication and ADMIN role check
router.use(authenticate, authorize(['ADMIN']));

router.get('/users', getAllUsers);
router.post('/users', createUser);
router.delete('/users/:id', deleteUser);

export default router;
