import { Router } from 'express';
import {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getDashboard,
  updateProfile,
} from '../controllers/userController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.get('/dashboard', protect, getDashboard);
router.put('/profile', protect, updateProfile);

router.get('/', protect, authorize('admin'), getUsers);
router.get('/:id', protect, authorize('admin'), getUser);
router.put('/:id', protect, updateUser);
router.delete('/:id', protect, authorize('admin'), deleteUser);

export default router;
