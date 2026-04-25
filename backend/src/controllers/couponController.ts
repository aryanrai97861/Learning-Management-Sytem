import { Request, Response } from 'express';
import Coupon from '../models/Coupon';
import { AuthRequest } from '../middleware/auth';

/**
 * @desc    Create a new coupon
 * @route   POST /api/coupons
 * @access  Admin
 */
export const createCoupon = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const couponData = {
      ...req.body,
      code: req.body.code?.toUpperCase(),
      createdBy: req.user!._id,
    };

    const existing = await Coupon.findOne({ code: couponData.code });
    if (existing) {
      res
        .status(400)
        .json({ success: false, message: 'Coupon code already exists' });
      return;
    }

    const coupon = await Coupon.create(couponData);
    res.status(201).json({ success: true, data: coupon });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get all coupons
 * @route   GET /api/coupons
 * @access  Admin
 */
export const getCoupons = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string || '';

    const query: any = {};
    if (search) {
      query.code = { $regex: search, $options: 'i' };
    }

    const total = await Coupon.countDocuments(query);
    const coupons = await Coupon.find(query)
      .populate('createdBy', 'name')
      .populate('applicableCourses', 'title')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: coupons,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get single coupon
 * @route   GET /api/coupons/:id
 * @access  Admin
 */
export const getCoupon = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const coupon = await Coupon.findById(req.params.id)
      .populate('createdBy', 'name')
      .populate('applicableCourses', 'title');

    if (!coupon) {
      res.status(404).json({ success: false, message: 'Coupon not found' });
      return;
    }

    res.status(200).json({ success: true, data: coupon });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update coupon
 * @route   PUT /api/coupons/:id
 * @access  Admin
 */
export const updateCoupon = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (req.body.code) {
      req.body.code = req.body.code.toUpperCase();
    }

    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!coupon) {
      res.status(404).json({ success: false, message: 'Coupon not found' });
      return;
    }

    res.status(200).json({ success: true, data: coupon });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete coupon
 * @route   DELETE /api/coupons/:id
 * @access  Admin
 */
export const deleteCoupon = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);

    if (!coupon) {
      res.status(404).json({ success: false, message: 'Coupon not found' });
      return;
    }

    res.status(200).json({ success: true, message: 'Coupon deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Validate & preview coupon discount
 * @route   POST /api/coupons/validate
 * @access  Private
 */
export const validateCoupon = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { code, courseId, originalPrice } = req.body;

    if (!code || !courseId || originalPrice === undefined) {
      res.status(400).json({
        success: false,
        message: 'code, courseId and originalPrice are required',
      });
      return;
    }

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      validFrom: { $lte: new Date() },
      validUntil: { $gte: new Date() },
    });

    if (!coupon) {
      res
        .status(400)
        .json({ success: false, message: 'Invalid or expired coupon' });
      return;
    }

    if (coupon.maxUsage > 0 && coupon.usageCount >= coupon.maxUsage) {
      res
        .status(400)
        .json({ success: false, message: 'Coupon usage limit reached' });
      return;
    }

    if (
      coupon.applicableCourses.length > 0 &&
      !coupon.applicableCourses.some((id) => id.toString() === courseId)
    ) {
      res
        .status(400)
        .json({ success: false, message: 'Coupon not applicable to this course' });
      return;
    }

    if (originalPrice < coupon.minPurchase) {
      res.status(400).json({
        success: false,
        message: `Minimum purchase amount is ₹${coupon.minPurchase}`,
      });
      return;
    }

    let discount = 0;
    if (coupon.discountType === 'percent') {
      discount = (originalPrice * coupon.discountValue) / 100;
      if (coupon.maxDiscount > 0 && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.discountValue;
    }

    const finalPrice = Math.max(0, originalPrice - discount);

    res.status(200).json({
      success: true,
      data: {
        valid: true,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount: Math.round(discount * 100) / 100,
        finalPrice: Math.round(finalPrice * 100) / 100,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
