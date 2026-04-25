import { Router } from 'express';
import {
  createOrder,
  verifyPayment,
  getAllPayments,
  getMyPayments,
  processRefund,
  getRazorpayKey,
} from '../controllers/paymentController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.get('/razorpay-key', protect, getRazorpayKey);
router.post('/checkout', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/my', protect, getMyPayments);
router.get('/', protect, authorize('admin'), getAllPayments);
router.post('/:id/refund', protect, authorize('admin'), processRefund);

export default router;
