# LearnHub — Learning Management System

A full-stack **MERN** (MongoDB, Express, React, Node.js) Learning Management System with real Razorpay payment integration.

## ✨ Features

### 1. 👤 User Management System
- User registration & login with JWT authentication
- Role-based access control (Admin / Instructor / Student)
- Secure OTP-based password recovery via email
- Profile management with avatar, bio, phone
- Admin can view, edit, deactivate any user

### 2. 📚 Course Management System
- Full CRUD for courses (create, read, update, delete)
- Course modules with lessons (embedded documents)
- Categories, levels, tags, requirements
- Search, filter, sort, pagination
- Enrollment tracking with progress

### 3. 💳 Payment Management System
- **Real Razorpay integration** (order creation, checkout, signature verification)
- Payment history for users and admin
- Refund processing via Razorpay API
- Revenue analytics dashboard

### 4. 🎟️ Coupon Management System
- Create flat or percentage discount coupons
- Validity period (from/until dates)
- Usage limits and tracking
- Minimum purchase and max discount caps
- Course-specific coupon targeting
- Real-time coupon validation at checkout

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, React Router v6 |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB Atlas + Mongoose 8 |
| Auth & Email | JWT, bcryptjs, Nodemailer (SMTP) |
| Payments | Razorpay SDK |
| Styling | Vanilla CSS (custom design system) |

## 📁 Project Structure

```
lms-mern/
├── backend/
│   ├── src/
│   │   ├── config/       # Database connection
│   │   ├── controllers/  # Business logic
│   │   ├── middleware/    # Auth & error handling
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # Express routers
│   │   ├── utils/        # Helper functions
│   │   ├── seed.ts       # Database seeder
│   │   └── server.ts     # Entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/          # Axios services
│   │   ├── components/   # Reusable UI components
│   │   ├── context/      # React Context (Auth)
│   │   ├── pages/        # Route-level pages
│   │   ├── styles/       # CSS design system
│   │   ├── types/        # TypeScript interfaces
│   │   ├── App.tsx       # Router
│   │   └── main.tsx      # Entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── design_document.md
│   └── generate-ppt.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Razorpay account ([dashboard.razorpay.com](https://dashboard.razorpay.com))

### 1. Clone & Install

```bash
# Backend
cd backend
cp .env.example .env   # Edit with your credentials
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Edit `backend/.env`:
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/lms
JWT_SECRET=your_super_secret_key
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
MAIL_FROM_NAME="LMS Admin"
MAIL_FROM_ADDRESS=your_email@gmail.com
```

### 3. Seed Database

```bash
cd backend
npm run seed
```

### 4. Run Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

### 📋 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@lms.com | admin123 |
| Instructor | sarah@lms.com | instructor123 |
| Instructor | michael@lms.com | instructor123 |
| Student | student@lms.com | student123 |

### 🎟️ Test Coupons
- `WELCOME50` — 50% off (max ₹1,500)
- `FLAT500` — ₹500 flat discount
- `NEWUSER25` — 25% off (max ₹1,000)

## 📡 API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/forgotpassword` | Public |
| POST | `/api/auth/resetpassword` | Public |
| GET | `/api/auth/me` | Auth |

### Users
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/users` | Admin |
| GET | `/api/users/:id` | Admin |
| PUT | `/api/users/:id` | Admin/Self |
| DELETE | `/api/users/:id` | Admin |
| GET | `/api/users/dashboard` | Auth |
| PUT | `/api/users/profile` | Auth |

### Courses
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/courses` | Public |
| GET | `/api/courses/:id` | Public |
| POST | `/api/courses` | Admin/Instructor |
| PUT | `/api/courses/:id` | Admin/Owner |
| DELETE | `/api/courses/:id` | Admin/Owner |
| GET | `/api/courses/enrolled/my` | Auth |
| GET | `/api/courses/admin/all` | Admin |

### Payments
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/payments/checkout` | Auth |
| POST | `/api/payments/verify` | Auth |
| GET | `/api/payments/my` | Auth |
| GET | `/api/payments` | Admin |
| POST | `/api/payments/:id/refund` | Admin |

### Coupons
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/coupons` | Admin |
| GET | `/api/coupons` | Admin |
| PUT | `/api/coupons/:id` | Admin |
| DELETE | `/api/coupons/:id` | Admin |
| POST | `/api/coupons/validate` | Auth |

## 📄 License

MIT
