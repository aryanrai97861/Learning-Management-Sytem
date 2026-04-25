import { Request, Response } from 'express';
import User from '../models/User';
import Enrollment from '../models/Enrollment';
import Payment from '../models/Payment';
import Course from '../models/Course';
import { AuthRequest } from '../middleware/auth';

/**
 * @desc    Get all users (paginated)
 * @route   GET /api/users
 * @access  Admin
 */
export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string || '';
    const role = req.query.role as string || '';

    const query: any = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) query.role = role;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get single user
 * @route   GET /api/users/:id
 * @access  Admin
 */
export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update user
 * @route   PUT /api/users/:id
 * @access  Admin / Self
 */
export const updateUser = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { name, email, phone, bio, avatar, role, isActive } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    // Only admins can change role and isActive status
    if (req.user!.role !== 'admin') {
      if (req.user!._id.toString() !== req.params.id) {
        res.status(403).json({ success: false, message: 'Not authorized' });
        return;
      }
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;
    if (req.user!.role === 'admin') {
      if (role) user.role = role;
      if (isActive !== undefined) user.isActive = isActive;
    }

    await user.save();

    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete (deactivate) user
 * @route   DELETE /api/users/:id
 * @access  Admin
 */
export const deleteUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    user.isActive = false;
    await user.save();

    res.status(200).json({ success: true, message: 'User deactivated' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/users/dashboard
 * @access  Private
 */
export const getDashboard = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!._id;
    const role = req.user!.role;

    if (role === 'admin') {
      const [totalUsers, totalCourses, totalPayments, totalRevenue] =
        await Promise.all([
          User.countDocuments(),
          Course.countDocuments(),
          Payment.countDocuments({ status: 'completed' }),
          Payment.aggregate([
            { $match: { status: 'completed' } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
          ]),
        ]);

      const recentPayments = await Payment.find({ status: 'completed' })
        .populate('user', 'name email')
        .populate('course', 'title')
        .sort({ createdAt: -1 })
        .limit(5);

      res.status(200).json({
        success: true,
        data: {
          totalUsers,
          totalCourses,
          totalPayments,
          totalRevenue: totalRevenue[0]?.total || 0,
          recentPayments,
        },
      });
    } else if (role === 'instructor') {
      const courses = await Course.find({ instructor: userId });
      const courseIds = courses.map((c) => c._id);

      const [totalStudents, totalRevenue] = await Promise.all([
        Enrollment.countDocuments({ course: { $in: courseIds } }),
        Payment.aggregate([
          { $match: { course: { $in: courseIds }, status: 'completed' } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
      ]);

      res.status(200).json({
        success: true,
        data: {
          totalCourses: courses.length,
          totalStudents,
          totalRevenue: totalRevenue[0]?.total || 0,
          courses,
        },
      });
    } else {
      const enrollments = await Enrollment.find({ student: userId })
        .populate('course')
        .sort({ createdAt: -1 });

      const payments = await Payment.find({ user: userId })
        .populate('course', 'title thumbnail')
        .sort({ createdAt: -1 })
        .limit(5);

      res.status(200).json({
        success: true,
        data: {
          totalEnrollments: enrollments.length,
          enrollments,
          recentPayments: payments,
        },
      });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update profile (own)
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { name, phone, bio, avatar } = req.body;

    const user = await User.findById(req.user!._id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
