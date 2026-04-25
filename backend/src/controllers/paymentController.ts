import { Request, Response } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import Payment from '../models/Payment';
import Course from '../models/Course';
import Enrollment from '../models/Enrollment';
import Coupon from '../models/Coupon';
import { AuthRequest } from '../middleware/auth';

// Initialize Razorpay instance
const getRazorpayInstance = (): Razorpay => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });
};

/**
 * @desc    Create Razorpay order (checkout)
 * @route   POST /api/payments/checkout
 * @access  Private
 */
export const createOrder = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { courseId, couponCode } = req.body;
    const userId = req.user!._id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: userId,
      course: courseId,
      status: { $ne: 'cancelled' },
    });
    if (existingEnrollment) {
      res
        .status(400)
        .json({ success: false, message: 'Already enrolled in this course' });
      return;
    }

    let finalAmount = course.price;
    let discount = 0;
    let couponId = undefined;

    // Apply coupon if provided
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        validFrom: { $lte: new Date() },
        validUntil: { $gte: new Date() },
      });

      if (!coupon) {
        res.status(400).json({ success: false, message: 'Invalid or expired coupon' });
        return;
      }

      if (coupon.maxUsage > 0 && coupon.usageCount >= coupon.maxUsage) {
        res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
        return;
      }

      if (
        coupon.applicableCourses.length > 0 &&
        !coupon.applicableCourses.some(
          (id) => id.toString() === courseId
        )
      ) {
        res
          .status(400)
          .json({ success: false, message: 'Coupon not applicable to this course' });
        return;
      }

      if (course.price < coupon.minPurchase) {
        res.status(400).json({
          success: false,
          message: `Minimum purchase amount is ₹${coupon.minPurchase}`,
        });
        return;
      }

      if (coupon.discountType === 'percent') {
        discount = (course.price * coupon.discountValue) / 100;
        if (coupon.maxDiscount > 0 && discount > coupon.maxDiscount) {
          discount = coupon.maxDiscount;
        }
      } else {
        discount = coupon.discountValue;
      }

      finalAmount = Math.max(0, course.price - discount);
      couponId = coupon._id;
    }

    // If course is free (after discount), auto-enroll
    if (finalAmount === 0) {
      const payment = await Payment.create({
        user: userId,
        course: courseId,
        amount: 0,
        originalAmount: course.price,
        discount,
        coupon: couponId,
        razorpayOrderId: `free_${Date.now()}`,
        status: 'completed',
      });

      await Enrollment.create({
        student: userId,
        course: courseId,
        payment: payment._id,
      });

      await Course.findByIdAndUpdate(courseId, {
        $inc: { enrollmentCount: 1 },
      });

      if (couponId) {
        await Coupon.findByIdAndUpdate(couponId, {
          $inc: { usageCount: 1 },
        });
      }

      res.status(200).json({
        success: true,
        data: { free: true, message: 'Enrolled successfully (free)' },
      });
      return;
    }

    // Create Razorpay order
    const razorpay = getRazorpayInstance();
    const order = await razorpay.orders.create({
      amount: Math.round(finalAmount * 100), // Convert to paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
      notes: {
        courseId,
        userId: userId.toString(),
        couponCode: couponCode || '',
      },
    });

    // Store payment record
    await Payment.create({
      user: userId,
      course: courseId,
      amount: finalAmount,
      originalAmount: course.price,
      discount,
      coupon: couponId,
      razorpayOrderId: order.id,
      status: 'created',
    });

    res.status(200).json({
      success: true,
      data: {
        orderId: order.id,
        amount: finalAmount,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
        courseTitle: course.title,
        discount,
      },
    });
  } catch (error: any) {
    console.error('Checkout error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Verify Razorpay payment
 * @route   POST /api/payments/verify
 * @access  Private
 */
export const verifyPayment = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    // Verify signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      // Mark payment as failed
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: 'failed' }
      );

      res
        .status(400)
        .json({ success: false, message: 'Payment verification failed' });
      return;
    }

    // Update payment record
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'completed',
      },
      { new: true }
    );

    if (!payment) {
      res
        .status(404)
        .json({ success: false, message: 'Payment record not found' });
      return;
    }

    // Create enrollment
    await Enrollment.create({
      student: payment.user,
      course: payment.course,
      payment: payment._id,
    });

    // Increment enrollment count
    await Course.findByIdAndUpdate(payment.course, {
      $inc: { enrollmentCount: 1 },
    });

    // Increment coupon usage
    if (payment.coupon) {
      await Coupon.findByIdAndUpdate(payment.coupon, {
        $inc: { usageCount: 1 },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified and enrollment created',
      data: payment,
    });
  } catch (error: any) {
    console.error('Payment verification error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get all payments (admin)
 * @route   GET /api/payments
 * @access  Admin
 */
export const getAllPayments = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string || '';

    const query: any = {};
    if (status) query.status = status;

    const total = await Payment.countDocuments(query);
    const payments = await Payment.find(query)
      .populate('user', 'name email')
      .populate('course', 'title price')
      .populate('coupon', 'code discountType discountValue')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // Aggregate total revenue
    const revenueAgg = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      success: true,
      data: payments,
      stats: {
        totalRevenue: revenueAgg[0]?.total || 0,
        completedCount: revenueAgg[0]?.count || 0,
      },
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get my payments
 * @route   GET /api/payments/my
 * @access  Private
 */
export const getMyPayments = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const payments = await Payment.find({ user: req.user!._id })
      .populate('course', 'title thumbnail price')
      .populate('coupon', 'code')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: payments });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Process refund
 * @route   POST /api/payments/:id/refund
 * @access  Admin
 */
export const processRefund = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      res.status(404).json({ success: false, message: 'Payment not found' });
      return;
    }

    if (payment.status !== 'completed') {
      res
        .status(400)
        .json({ success: false, message: 'Only completed payments can be refunded' });
      return;
    }

    // Process Razorpay refund
    const razorpay = getRazorpayInstance();
    const refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
      amount: Math.round(payment.amount * 100),
      notes: { reason: req.body.reason || 'Admin refund' },
    });

    // Update payment record
    payment.status = 'refunded';
    payment.refundId = refund.id;
    payment.refundedAt = new Date();
    await payment.save();

    // Cancel enrollment
    await Enrollment.findOneAndUpdate(
      { student: payment.user, course: payment.course },
      { status: 'cancelled' }
    );

    // Decrement enrollment count
    await Course.findByIdAndUpdate(payment.course, {
      $inc: { enrollmentCount: -1 },
    });

    res.status(200).json({
      success: true,
      message: 'Refund processed successfully',
      data: payment,
    });
  } catch (error: any) {
    console.error('Refund error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get Razorpay key (for frontend)
 * @route   GET /api/payments/razorpay-key
 * @access  Private
 */
export const getRazorpayKey = async (
  _req: Request,
  res: Response
): Promise<void> => {
  res.status(200).json({
    success: true,
    data: { keyId: process.env.RAZORPAY_KEY_ID },
  });
};
