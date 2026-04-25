import { Router } from 'express';
import {
  getCourses,
  getAllCoursesAdmin,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  getEnrolledCourses,
  checkEnrollment,
} from '../controllers/courseController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

// Public
router.get('/', getCourses);
router.get('/enrolled/my', protect, getEnrolledCourses);
router.get('/admin/all', protect, authorize('admin'), getAllCoursesAdmin);
router.get('/:id', getCourse);
router.get('/:id/enrollment-status', protect, checkEnrollment);

// Admin / Instructor
router.post('/', protect, authorize('admin', 'instructor'), createCourse);
router.put('/:id', protect, authorize('admin', 'instructor'), updateCourse);
router.delete('/:id', protect, authorize('admin', 'instructor'), deleteCourse);

export default router;
