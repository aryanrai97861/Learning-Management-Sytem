import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db';
import User from './models/User';
import Course from './models/Course';
import Coupon from './models/Coupon';

dotenv.config();

const seedData = async (): Promise<void> => {
  try {
    await connectDB();
    console.log('🗑️ Clearing existing data...');

    await User.deleteMany({});
    await Course.deleteMany({});
    await Coupon.deleteMany({});

    console.log('👤 Creating users...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@lms.com',
      password: 'admin123',
      role: 'admin',
      bio: 'Platform administrator',
    });

    const instructor1 = await User.create({
      name: 'Dr. Sarah Johnson',
      email: 'sarah@lms.com',
      password: 'instructor123',
      role: 'instructor',
      bio: 'Senior Full-Stack Developer with 10+ years of experience. Expert in React, Node.js, and cloud architecture.',
    });

    const instructor2 = await User.create({
      name: 'Prof. Michael Chen',
      email: 'michael@lms.com',
      password: 'instructor123',
      role: 'instructor',
      bio: 'Data Science and ML researcher. PhD from MIT. Published 50+ papers in top conferences.',
    });

    const student = await User.create({
      name: 'Alex Student',
      email: 'student@lms.com',
      password: 'student123',
      role: 'student',
      bio: 'Aspiring developer learning full-stack web development.',
    });

    console.log('📚 Creating courses...');
    await Course.create([
      {
        title: 'Complete React & Node.js Developer Course',
        description:
          'Master modern web development from scratch. Build production-ready applications with React 18, Node.js, Express, and MongoDB. Covers hooks, context API, REST APIs, authentication, deployment, and best practices.',
        shortDescription: 'Full-stack web development with React and Node.js',
        instructor: instructor1._id,
        price: 2999,
        category: 'Web Development',
        level: 'beginner',
        isPublished: true,
        totalDuration: 4200,
        tags: ['react', 'node.js', 'mongodb', 'express', 'mern'],
        requirements: [
          'Basic HTML, CSS & JavaScript knowledge',
          'A computer with internet access',
          'Willingness to learn',
        ],
        whatYouWillLearn: [
          'Build full-stack web applications with MERN stack',
          'Implement JWT authentication and authorization',
          'Create RESTful APIs with Express.js',
          'Deploy applications to cloud platforms',
        ],
        modules: [
          {
            title: 'Introduction to React',
            order: 1,
            lessons: [
              { title: 'What is React?', content: 'Introduction to React ecosystem', duration: 15, order: 1 },
              { title: 'Setting up Development Environment', content: 'Installing Node.js, VS Code setup', duration: 20, order: 2 },
              { title: 'JSX Fundamentals', content: 'Understanding JSX syntax', duration: 25, order: 3 },
            ],
          },
          {
            title: 'React Hooks & State Management',
            order: 2,
            lessons: [
              { title: 'useState Hook', content: 'Managing component state', duration: 30, order: 1 },
              { title: 'useEffect Hook', content: 'Side effects in React', duration: 25, order: 2 },
              { title: 'Context API', content: 'Global state management', duration: 35, order: 3 },
            ],
          },
          {
            title: 'Backend with Node.js & Express',
            order: 3,
            lessons: [
              { title: 'Express Server Setup', content: 'Setting up an Express server', duration: 20, order: 1 },
              { title: 'REST API Design', content: 'Designing RESTful endpoints', duration: 30, order: 2 },
              { title: 'MongoDB & Mongoose', content: 'Database integration', duration: 40, order: 3 },
            ],
          },
        ],
      },
      {
        title: 'Python for Data Science & Machine Learning',
        description:
          'Comprehensive guide to Data Science with Python. Learn NumPy, Pandas, Matplotlib, Scikit-Learn, TensorFlow, and real-world projects. From data cleaning to deploying ML models in production.',
        shortDescription: 'Data Science & ML with Python from beginner to pro',
        instructor: instructor2._id,
        price: 3499,
        category: 'Data Science',
        level: 'intermediate',
        isPublished: true,
        totalDuration: 5400,
        tags: ['python', 'data-science', 'machine-learning', 'tensorflow', 'pandas'],
        requirements: [
          'Basic Python programming knowledge',
          'Understanding of basic mathematics',
          'Python 3.x installed on your computer',
        ],
        whatYouWillLearn: [
          'Analyze data with NumPy and Pandas',
          'Create stunning visualizations with Matplotlib & Seaborn',
          'Build and train ML models with Scikit-Learn',
          'Deep Learning with TensorFlow & Keras',
        ],
        modules: [
          {
            title: 'Python Fundamentals for DS',
            order: 1,
            lessons: [
              { title: 'Python Data Types & Structures', content: 'Lists, dicts, sets, tuples', duration: 30, order: 1 },
              { title: 'NumPy Arrays', content: 'Numerical computing with NumPy', duration: 40, order: 2 },
            ],
          },
          {
            title: 'Data Analysis with Pandas',
            order: 2,
            lessons: [
              { title: 'DataFrames & Series', content: 'Core Pandas data structures', duration: 35, order: 1 },
              { title: 'Data Cleaning', content: 'Handling missing data', duration: 30, order: 2 },
              { title: 'Exploratory Data Analysis', content: 'EDA techniques', duration: 45, order: 3 },
            ],
          },
        ],
      },
      {
        title: 'Advanced TypeScript & Design Patterns',
        description:
          'Deep dive into TypeScript advanced features and software design patterns. Covers generics, decorators, utility types, SOLID principles, and 15+ design patterns with real-world examples.',
        shortDescription: 'Master TypeScript generics, patterns & architecture',
        instructor: instructor1._id,
        price: 1999,
        category: 'Web Development',
        level: 'advanced',
        isPublished: true,
        totalDuration: 3000,
        tags: ['typescript', 'design-patterns', 'architecture', 'solid'],
        requirements: ['Solid JavaScript knowledge', 'Basic TypeScript experience'],
        whatYouWillLearn: [
          'Advanced TypeScript type system',
          'Implement 15+ design patterns',
          'SOLID principles in practice',
          'Build scalable, maintainable applications',
        ],
        modules: [
          {
            title: 'TypeScript Advanced Types',
            order: 1,
            lessons: [
              { title: 'Generics Deep Dive', content: 'Advanced generics usage', duration: 40, order: 1 },
              { title: 'Utility Types', content: 'Record, Partial, Pick, Omit etc.', duration: 35, order: 2 },
            ],
          },
        ],
      },
      {
        title: 'Cloud Computing with AWS',
        description:
          'Learn Amazon Web Services from scratch. Deploy scalable applications using EC2, S3, Lambda, DynamoDB, API Gateway, and more. Prepare for AWS Solutions Architect certification.',
        shortDescription: 'AWS cloud services for developers',
        instructor: instructor2._id,
        price: 4499,
        category: 'Cloud Computing',
        level: 'intermediate',
        isPublished: true,
        totalDuration: 4800,
        tags: ['aws', 'cloud', 'devops', 'ec2', 's3', 'lambda'],
        requirements: ['Basic networking knowledge', 'Linux command line basics'],
        whatYouWillLearn: [
          'Deploy applications to AWS EC2',
          'Build serverless apps with Lambda',
          'Manage storage with S3',
          'Design highly available architectures',
        ],
        modules: [
          {
            title: 'AWS Fundamentals',
            order: 1,
            lessons: [
              { title: 'AWS Overview', content: 'Introduction to cloud computing and AWS services', duration: 20, order: 1 },
              { title: 'IAM & Security', content: 'Identity and Access Management', duration: 30, order: 2 },
            ],
          },
        ],
      },
      {
        title: 'UI/UX Design Masterclass',
        description:
          'Learn the principles of great UI/UX design. Covers user research, wireframing, prototyping with Figma, design systems, accessibility, and portfolio building.',
        shortDescription: 'Product design from research to high-fidelity prototypes',
        instructor: instructor1._id,
        price: 2499,
        category: 'UI/UX Design',
        level: 'beginner',
        isPublished: true,
        totalDuration: 3600,
        tags: ['ui', 'ux', 'figma', 'design', 'prototyping'],
        requirements: ['No prior design experience needed', 'A keen eye for aesthetics'],
        whatYouWillLearn: [
          'Conduct user research and usability testing',
          'Create wireframes and high-fidelity mockups',
          'Master Figma for design and prototyping',
          'Build a professional design portfolio',
        ],
        modules: [
          {
            title: 'Design Thinking',
            order: 1,
            lessons: [
              { title: 'What is UX?', content: 'Introduction to UX principles', duration: 20, order: 1 },
              { title: 'User Research Methods', content: 'Interviews, surveys, personas', duration: 35, order: 2 },
            ],
          },
        ],
      },
      {
        title: 'Cybersecurity Fundamentals',
        description:
          'Comprehensive introduction to cybersecurity. Learn ethical hacking, network security, cryptography, vulnerability assessment, and incident response. Hands-on labs included.',
        shortDescription: 'Ethical hacking and network security essentials',
        instructor: instructor2._id,
        price: 3999,
        category: 'Cybersecurity',
        level: 'beginner',
        isPublished: true,
        totalDuration: 5000,
        tags: ['security', 'ethical-hacking', 'networking', 'cryptography'],
        requirements: ['Basic computer networking', 'Linux basics helpful'],
        whatYouWillLearn: [
          'Understand common attack vectors',
          'Perform vulnerability assessments',
          'Implement network security controls',
          'Incident response procedures',
        ],
        modules: [
          {
            title: 'Security Foundations',
            order: 1,
            lessons: [
              { title: 'CIA Triad', content: 'Confidentiality, Integrity, Availability', duration: 25, order: 1 },
              { title: 'Threat Landscape', content: 'Modern cyber threats overview', duration: 30, order: 2 },
            ],
          },
        ],
      },
    ]);

    console.log('🎟️ Creating coupons...');
    await Coupon.create([
      {
        code: 'WELCOME50',
        discountType: 'percent',
        discountValue: 50,
        minPurchase: 999,
        maxDiscount: 1500,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
        maxUsage: 100,
        isActive: true,
        createdBy: admin._id,
      },
      {
        code: 'FLAT500',
        discountType: 'flat',
        discountValue: 500,
        minPurchase: 1999,
        maxDiscount: 500,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
        maxUsage: 50,
        isActive: true,
        createdBy: admin._id,
      },
      {
        code: 'NEWUSER25',
        discountType: 'percent',
        discountValue: 25,
        minPurchase: 0,
        maxDiscount: 1000,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        maxUsage: 200,
        isActive: true,
        createdBy: admin._id,
      },
    ]);

    console.log('');
    console.log('✅ Seed completed successfully!');
    console.log('');
    console.log('📋 Test Credentials:');
    console.log('────────────────────────────────');
    console.log('Admin:      admin@lms.com / admin123');
    console.log('Instructor: sarah@lms.com / instructor123');
    console.log('Instructor: michael@lms.com / instructor123');
    console.log('Student:    student@lms.com / student123');
    console.log('────────────────────────────────');
    console.log('');
    console.log('🎟️ Coupons: WELCOME50, FLAT500, NEWUSER25');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedData();
