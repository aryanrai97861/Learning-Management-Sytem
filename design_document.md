# LearnHub LMS — Design Document

## 1. Introduction

### 1.1 Purpose
This document describes the architecture, design decisions, and technical specifications of **LearnHub**, a Learning Management System built with the MERN stack (MongoDB, Express, React, Node.js) using TypeScript throughout.

### 1.2 Scope
The system covers four core management modules:
1. **User Management** — Registration, authentication, authorization, profile management
2. **Course Management** — Course CRUD, content organization, enrollment
3. **Payment Management** — Razorpay payment integration, transactions, refunds
4. **Coupon Management** — Discount codes, validation, usage tracking

### 1.3 Technology Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Frontend | React + Vite | 18.x / 5.x |
| Backend | Node.js + Express | 20.x / 4.x |
| Database | MongoDB Atlas + Mongoose | 7.x / 8.x |
| Language | TypeScript | 5.x |
| Auth | JWT (jsonwebtoken) | 9.x |
| Email / Comm | Nodemailer (SMTP) | 6.x |
| Payments | Razorpay SDK | 2.x |
| Styling | Vanilla CSS | — |

---

## 2. System Architecture

### 2.1 High-Level Architecture

```
┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
│              │       │                  │       │              │
│  React SPA   │──────>│  Express API     │──────>│  MongoDB     │
│  (Vite)      │ HTTP  │  (Node.js)       │Mongoose│  Atlas      │
│  Port: 5173  │<──────│  Port: 5000      │<──────│  Cloud DB    │
│              │       │                  │       │              │
└──────────────┘       └────────┬─────────┘       └──────────────┘
                                │
                                │ HTTPS
                                ▼
                       ┌──────────────────┐
                       │   Razorpay API   │
                       │   Payment GW     │
                       └──────────────────┘
```

### 2.2 Request Flow

```
Client Request
     │
     ▼
[React Router] ──> Page Component ──> API Service (Axios)
                                          │
                                          ▼
                                   [Express Router]
                                          │
                                          ▼
                                   [Auth Middleware]
                                   (JWT verification)
                                          │
                                          ▼
                                   [Controller Logic]
                                          │
                                          ▼
                                   [Mongoose Model]
                                          │
                                          ▼
                                   [MongoDB Atlas]
```

---

## 3. Database Design

### 3.1 Entity-Relationship Diagram

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│    User      │     │    Course     │     │   Coupon      │
│──────────────│     │──────────────│     │──────────────│
│ _id          │     │ _id          │     │ _id          │
│ name         │◄────│ instructor   │     │ code         │
│ email        │     │ title        │     │ discountType │
│ password     │     │ description  │     │ discountValue│
│ role         │     │ price        │     │ minPurchase  │
│ avatar       │     │ category     │     │ maxDiscount  │
│ phone        │     │ level        │     │ validFrom    │
│ bio          │     │ modules[]    │     │ validUntil   │
│ isActive     │     │ isPublished  │     │ maxUsage     │
│ timestamps   │     │ enrollCount  │     │ usageCount   │
└──────┬───────┘     │ tags[]       │     │ isActive     │
       │             │ timestamps   │     │ createdBy    │──> User
       │             └──────┬───────┘     └──────┬───────┘
       │                    │                    │
       │             ┌──────┴───────┐            │
       │             │ Module       │            │
       │             │──────────────│            │
       │             │ title        │            │
       │             │ order        │            │
       │             │ lessons[]    │            │
       │             │   ├─ title   │            │
       │             │   ├─ content │            │
       │             │   ├─ videoUrl│            │
       │             │   ├─ duration│            │
       │             │   └─ order   │            │
       │             └──────────────┘            │
       │                                         │
       ▼                                         │
┌──────────────┐     ┌──────────────┐            │
│  Enrollment  │     │   Payment    │            │
│──────────────│     │──────────────│            │
│ _id          │     │ _id          │            │
│ student ─────│──>U │ user ────────│──> User    │
│ course ──────│──>C │ course ──────│──> Course  │
│ payment ─────│──>P │ coupon ──────│──> Coupon ─┘
│ progress     │     │ amount       │
│ completedLsn │     │ originalAmt  │
│ status       │     │ discount     │
│ timestamps   │     │ rzpOrderId   │
└──────────────┘     │ rzpPaymentId │
                     │ rzpSignature │
                     │ status       │
                     │ timestamps   │
                     └──────────────┘
```

### 3.2 Collections Summary

| Collection | Purpose | Key Indexes |
|-----------|---------|-------------|
| `users` | User accounts & roles | `email` (unique) |
| `courses` | Course catalog | `title text`, `description text` |
| `enrollments` | Student-course links | `student+course` (unique compound) |
| `payments` | Transaction records | `razorpayOrderId`, `user+createdAt` |
| `coupons` | Discount codes | `code` (unique), `validUntil` |

---

## 4. API Design

### 4.1 Authentication Flow

```
1. User sends POST /api/auth/register or /api/auth/login
2. Server validates credentials, generates JWT
3. JWT returned to client, stored in localStorage
4. Client sends JWT in Authorization header: Bearer <token>
5. Auth middleware verifies token, attaches user to request
6. Role middleware checks user.role against allowed roles

### 4.2 Password Recovery Flow (OTP via SMTP)

1. User sends POST /api/auth/forgotpassword with email
2. Server generates 6-digit OTP, hashes it (SHA-256), saves to DB with 10m expiry
3. Server sends OTP to user via Nodemailer (SMTP)
4. User sends POST /api/auth/resetpassword with email, OTP, and new password
5. Server verifies hashed OTP, updates password, clears OTP
6. Returns new JWT token on success
```

### 4.2 Payment Flow (Razorpay)

```
┌─────────┐     ┌─────────┐     ┌──────────┐     ┌──────────┐
│ Client   │     │ Backend │     │ Razorpay │     │ MongoDB  │
│ (React)  │     │(Express)│     │   API    │     │          │
└────┬─────┘     └────┬────┘     └────┬─────┘     └────┬─────┘
     │                │               │                │
     │ 1. POST        │               │                │
     │ /checkout      │               │                │
     │ {courseId,      │               │                │
     │  couponCode}   │               │                │
     │───────────────>│               │                │
     │                │ 2. Create     │                │
     │                │    Order      │                │
     │                │──────────────>│                │
     │                │               │                │
     │                │ 3. Order ID   │                │
     │                │<──────────────│                │
     │                │               │                │
     │                │ 4. Save       │                │
     │                │    Payment    │                │
     │                │───────────────│───────────────>│
     │                │               │                │
     │ 5. Return      │               │                │
     │    orderId+key │               │                │
     │<───────────────│               │                │
     │                │               │                │
     │ 6. Open        │               │                │
     │    Razorpay    │               │                │
     │    Checkout    │               │                │
     │────────────────│──────────────>│                │
     │                │               │                │
     │ 7. Payment     │               │                │
     │    Success     │               │                │
     │<───────────────│───────────────│                │
     │                │               │                │
     │ 8. POST        │               │                │
     │ /verify        │               │                │
     │ {signature}    │               │                │
     │───────────────>│               │                │
     │                │ 9. Verify     │                │
     │                │    HMAC SHA256│                │
     │                │               │                │
     │                │ 10. Update    │                │
     │                │     Payment   │                │
     │                │     + Enroll  │                │
     │                │───────────────│───────────────>│
     │ 11. Success    │               │                │
     │<───────────────│               │                │
```

### 4.3 Coupon Validation Logic

```
Input: code, courseId, originalPrice

1. Find coupon by code (active, within validity period)
2. Check usage limit (maxUsage > 0 → usageCount < maxUsage)
3. Check course applicability (if applicableCourses specified)
4. Check minimum purchase (originalPrice >= minPurchase)
5. Calculate discount:
   - Percent: discount = price × value / 100 (capped at maxDiscount)
   - Flat: discount = value
6. Return: { valid, discount, finalPrice }
```

---

## 5. Frontend Architecture

### 5.1 Component Hierarchy

```
App
├── Navbar (global)
├── Routes
│   ├── Landing (public)
│   ├── Login / Register (public)
│   ├── CourseCatalog (public)
│   ├── CourseDetail (public)
│   ├── Checkout (auth)
│   ├── StudentDashboard (auth)
│   ├── Profile (auth)
│   └── Admin/ (admin only)
│       ├── Dashboard
│       ├── Users
│       ├── Courses
│       ├── Payments
│       └── Coupons
└── Context
    └── AuthContext (JWT state, user data)
```

### 5.2 State Management
- **AuthContext** — Login state, user object, token, role helpers
- **Local state** — Page-level data fetching via `useState` + `useEffect`
- **API layer** — Axios with request/response interceptors

### 5.3 Design System
- **Theme**: Dark mode with indigo-violet gradients
- **Typography**: Inter (Google Fonts)
- **Components**: Glassmorphism cards, gradient buttons, micro-animations
- **Layout**: CSS Grid + Flexbox, responsive breakpoints

---

## 6. Security Considerations

| Concern | Mitigation |
|---------|-----------|
| Password storage | bcryptjs with 12 salt rounds |
| Authentication | JWT with configurable expiry |
| Authorization | Middleware-based role guards |
| Payment security | Razorpay HMAC SHA-256 signature verification |
| Input validation | Mongoose schema validators |
| API protection | CORS restricted to client origin |
| Error handling | Centralized handler, no stack traces in production |
| Token exposure | Passwords excluded from queries (`select: false`) |
| OTP Security | Hashed with SHA-256 before DB storage (10 min expiry)|

---

## 7. Deployment Considerations

### 7.1 Environment Variables (Required)
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Long random string for JWT signing
- `RAZORPAY_KEY_ID` — From Razorpay dashboard
- `RAZORPAY_KEY_SECRET` — From Razorpay dashboard
- `CLIENT_URL` — Frontend origin for CORS
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — For sending OTP emails

### 7.2 Recommended Stack
- **Backend**: Railway / Render / AWS EC2
- **Frontend**: Vercel / Netlify
- **Database**: MongoDB Atlas (M0 free tier for development)

---

## 8. Future Enhancements

1. **Notifications** — Email/SMS on enrollment, payment, certificate
2. **Video Hosting** — Integration with YouTube/Vimeo or self-hosted (HLS)
3. **Quiz System** — Module/lesson quizzes with score tracking
4. **Discussion Forum** — Per-course Q&A threads
5. **Certificate Generation** — PDF certificates on course completion
6. **Analytics Dashboard** — Advanced charts with Chart.js/Recharts
7. **Instructor Dashboard** — Revenue analytics, student insights
8. **Docker** — Containerization with Docker Compose
