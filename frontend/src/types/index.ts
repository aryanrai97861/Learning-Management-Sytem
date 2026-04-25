export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'instructor' | 'student';
  avatar: string;
  phone: string;
  bio: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  token?: string;
}

export interface ILesson {
  _id?: string;
  title: string;
  content: string;
  videoUrl: string;
  duration: number;
  order: number;
}

export interface IModule {
  _id?: string;
  title: string;
  lessons: ILesson[];
  order: number;
}

export interface ICourse {
  _id: string;
  title: string;
  description: string;
  shortDescription: string;
  instructor: IUser;
  price: number;
  thumbnail: string;
  category: string;
  level: string;
  language: string;
  modules: IModule[];
  isPublished: boolean;
  enrollmentCount: number;
  rating: number;
  totalDuration: number;
  tags: string[];
  requirements: string[];
  whatYouWillLearn: string[];
  createdAt: string;
  updatedAt: string;
}

export interface IEnrollment {
  _id: string;
  student: string;
  course: ICourse;
  payment: string;
  progress: number;
  completedLessons: string[];
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface IPayment {
  _id: string;
  user: IUser;
  course: ICourse;
  amount: number;
  originalAmount: number;
  discount: number;
  coupon?: ICoupon;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  status: 'created' | 'completed' | 'failed' | 'refunded';
  currency: string;
  refundId?: string;
  refundedAt?: string;
  createdAt: string;
}

export interface ICoupon {
  _id: string;
  code: string;
  discountType: 'flat' | 'percent';
  discountValue: number;
  minPurchase: number;
  maxDiscount: number;
  validFrom: string;
  validUntil: string;
  maxUsage: number;
  usageCount: number;
  isActive: boolean;
  applicableCourses: ICourse[];
  createdBy: IUser;
  createdAt: string;
}

export interface IPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: IPagination;
  stats?: Record<string, number>;
}
