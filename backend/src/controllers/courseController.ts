import { Request, Response } from 'express';
import Course from '../models/Course';
import Enrollment from '../models/Enrollment';
import { AuthRequest } from '../middleware/auth';

/**
 * @desc    Get all courses (public, with filters)
 * @route   GET /api/courses
 * @access  Public
 */
export const getCourses = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const search = req.query.search as string || '';
    const category = req.query.category as string || '';
    const level = req.query.level as string || '';
    const sort = req.query.sort as string || '-createdAt';
    const minPrice = parseInt(req.query.minPrice as string) || 0;
    const maxPrice = parseInt(req.query.maxPrice as string) || 999999;

    const query: any = { isPublished: true };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) query.category = category;
    if (level) query.level = level;
    query.price = { $gte: minPrice, $lte: maxPrice };

    const total = await Course.countDocuments(query);
    const courses = await Course.find(query)
      .populate('instructor', 'name avatar')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: courses,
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
 * @desc    Get all courses (admin - includes unpublished)
 * @route   GET /api/courses/admin/all
 * @access  Admin
 */
export const getAllCoursesAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string || '';

    const query: any = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Course.countDocuments(query);
    const courses = await Course.find(query)
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: courses,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get single course
 * @route   GET /api/courses/:id
 * @access  Public
 */
export const getCourse = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const course = await Course.findById(req.params.id).populate(
      'instructor',
      'name avatar bio'
    );

    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    res.status(200).json({ success: true, data: course });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Create a new course
 * @route   POST /api/courses
 * @access  Admin / Instructor
 */
export const createCourse = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const courseData = {
      ...req.body,
      instructor: req.user!._id,
    };

    const course = await Course.create(courseData);
    await course.populate('instructor', 'name avatar');

    res.status(201).json({ success: true, data: course });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update course
 * @route   PUT /api/courses/:id
 * @access  Admin / Owner
 */
export const updateCourse = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    let course = await Course.findById(req.params.id);

    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    // Only admin or the instructor who created it can update
    if (
      req.user!.role !== 'admin' &&
      course.instructor.toString() !== req.user!._id.toString()
    ) {
      res
        .status(403)
        .json({ success: false, message: 'Not authorized to update this course' });
      return;
    }

    course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('instructor', 'name avatar');

    res.status(200).json({ success: true, data: course });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete course
 * @route   DELETE /api/courses/:id
 * @access  Admin / Owner
 */
export const deleteCourse = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    if (
      req.user!.role !== 'admin' &&
      course.instructor.toString() !== req.user!._id.toString()
    ) {
      res
        .status(403)
        .json({ success: false, message: 'Not authorized to delete this course' });
      return;
    }

    await Course.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: 'Course deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get enrolled courses for current student
 * @route   GET /api/courses/enrolled/my
 * @access  Student
 */
export const getEnrolledCourses = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const enrollments = await Enrollment.find({
      student: req.user!._id,
      status: { $ne: 'cancelled' },
    })
      .populate({
        path: 'course',
        populate: { path: 'instructor', select: 'name avatar' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: enrollments });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Check enrollment status
 * @route   GET /api/courses/:id/enrollment-status
 * @access  Private
 */
export const checkEnrollment = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user!._id,
      course: req.params.id,
      status: { $ne: 'cancelled' },
    });

    res.status(200).json({
      success: true,
      data: { isEnrolled: !!enrollment, enrollment },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
