import { Request, Response } from 'express';
import User from '../models/User';
import generateToken from '../utils/generateToken';
import { AuthRequest } from '../middleware/auth';
import { OAuth2Client } from 'google-auth-library';
import sendEmail from '../utils/sendEmail';
import crypto from 'crypto';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'Email already registered' });
      return;
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
    });

    const token = generateToken(user._id.toString());

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        token,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Login user & return token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Please provide email and password' });
      return;
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    if (!user.isActive) {
      res.status(401).json({ success: false, message: 'Account has been deactivated' });
      return;
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    const token = generateToken(user._id.toString());

    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        phone: user.phone,
        token,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get current logged-in user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user!._id);
    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Login/Signup user via Google OAuth
 * @route   POST /api/auth/google
 * @access  Public
 */
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
export const googleLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).json({ success: false, message: 'Token is required' });
      return;
    }

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload) {
      res.status(401).json({ success: false, message: 'Invalid Google token' });
      return;
    }

    const { email, name, picture, sub } = payload;
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        avatar: picture,
        googleId: sub,
        isEmailVerified: true,
      });
    } else if (!user.googleId) {
      // If user exists but no google ID, link them
      user.googleId = sub;
      // We do not overwrite password or anything else
      await user.save();
    }

    const jwtToken = generateToken(user._id.toString());
    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        token: jwtToken,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Forgot password -> Request OTP via Email
 * @route   POST /api/auth/forgotpassword
 * @access  Public
 */
export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
   try {
     const { email } = req.body;
     if (!email) {
       res.status(400).json({ success: false, message: 'Please provide an email' });
       return;
     }

     const user = await User.findOne({ email });
     if (!user) {
       res.status(404).json({ success: false, message: 'There is no user with that email' });
       return;
     }

     // Generate a 6-digit OTP
     const otp = Math.floor(100000 + Math.random() * 900000).toString();

     // Hash the OTP and save it
     user.otp = crypto.createHash('sha256').update(otp).digest('hex');
     user.otpExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

     await user.save({ validateBeforeSave: false });

     const message = `You requested a password reset.\n\nYour OTP is: ${otp}\n\nIt is valid for 10 minutes. If you did not request this, please ignore this email.`;

     try {
       await sendEmail({
         email: user.email,
         subject: 'Password Reset OTP requests',
         message,
       });

       res.status(200).json({ success: true, message: 'OTP sent to email successfully' });
     } catch (err) {
       user.otp = undefined;
       user.otpExpire = undefined;
       await user.save({ validateBeforeSave: false });
       res.status(500).json({ success: false, message: 'Email could not be sent' });
     }
   } catch (error: any) {
     res.status(500).json({ success: false, message: error.message });
   }
};

/**
 * @desc    Reset password using OTP
 * @route   POST /api/auth/resetpassword
 * @access  Public
 */
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
   try {
     const { email, otp, newPassword } = req.body;
     
     if (!email || !otp || !newPassword) {
       res.status(400).json({ success: false, message: 'Please provide email, otp and new password' });
       return;
     }

     const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

     const user = await User.findOne({
       email,
       otp: hashedOtp,
       otpExpire: { $gt: new Date(Date.now()) },
     });

     if (!user) {
       res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
       return;
     }

     user.password = newPassword;
     user.otp = undefined;
     user.otpExpire = undefined;
     
     await user.save();

     const token = generateToken(user._id.toString());

     res.status(200).json({
        success: true, 
        message: 'Password reset successful', 
        data: { token } 
     });
   } catch (error: any) {
     res.status(500).json({ success: false, message: error.message });
   }
};
