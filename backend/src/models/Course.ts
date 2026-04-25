import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILesson {
  title: string;
  content: string;
  videoUrl: string;
  duration: number;
  order: number;
}

export interface IModule {
  title: string;
  lessons: ILesson[];
  order: number;
}

export interface ICourse extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  shortDescription: string;
  instructor: Types.ObjectId;
  price: number;
  thumbnail: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  language: string;
  modules: IModule[];
  isPublished: boolean;
  enrollmentCount: number;
  rating: number;
  totalDuration: number;
  tags: string[];
  requirements: string[];
  whatYouWillLearn: string[];
  createdAt: Date;
  updatedAt: Date;
}

const lessonSchema = new Schema<ILesson>({
  title: { type: String, required: true },
  content: { type: String, default: '' },
  videoUrl: { type: String, default: '' },
  duration: { type: Number, default: 0 },
  order: { type: Number, default: 0 },
});

const moduleSchema = new Schema<IModule>({
  title: { type: String, required: true },
  lessons: [lessonSchema],
  order: { type: Number, default: 0 },
});

const courseSchema = new Schema<ICourse>(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    shortDescription: {
      type: String,
      default: '',
      maxlength: [300, 'Short description cannot exceed 300 characters'],
    },
    instructor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    thumbnail: { type: String, default: '' },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Web Development',
        'Mobile Development',
        'Data Science',
        'Machine Learning',
        'DevOps',
        'Cloud Computing',
        'Cybersecurity',
        'UI/UX Design',
        'Digital Marketing',
        'Business',
        'Other',
      ],
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    language: { type: String, default: 'English' },
    modules: [moduleSchema],
    isPublished: { type: Boolean, default: false },
    enrollmentCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalDuration: { type: Number, default: 0 },
    tags: [{ type: String }],
    requirements: [{ type: String }],
    whatYouWillLearn: [{ type: String }],
  },
  { timestamps: true }
);

// Text index for search
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });

export default mongoose.model<ICourse>('Course', courseSchema);
