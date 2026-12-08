# Product Requirements Document (PRD)
**Project Name:** Apex Fitness Club  
**Document Version:** 1.0  
**Status:** Ready for Development  
**Target Stack:** Next.js (TypeScript) • Node.js & Express (TypeScript) • MongoDB Atlas • Razorpay  
**Design & Agent Tooling:** Google Stitch (`DESIGN.md`), Mobbin MCP, Google Antigravity  

---

## 1. Executive Summary
**Apex Fitness Club** is an ultra-luxury fitness and wellness club web platform designed with an obsidian-black and brushed-gold editorial aesthetic. The platform allows prospective members to explore the club's facilities, create an authenticated account, purchase tiered memberships (**1 Month**, **3 Months**, or **1 Year**) via **Razorpay**, and access a private Member Dashboard featuring a live membership countdown, digital QR check-in pass, and billing history.

---

## 2. Target Audience & Brand Positioning
* **Target Audience:** High-net-worth individuals, executives, and serious fitness enthusiasts seeking a private, uncrowded, boutique training and recovery environment.
* **Brand Tone:** Exclusive, architectural, disciplined, and understated luxury.
* **Visual Identity:** Deep obsidian backgrounds (`#0A0A0A`), matte charcoal surfaces (`#141416`), brushed champagne gold (`#C5A059`), crisp off-white typography (`#F5F5F7`), and sharp `2px–4px` geometric edges.

---

## 3. System Architecture & Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion | SSR/CSR pages, responsive luxury UI, smooth micro-interactions, protected member routes |
| **Backend** | Node.js, Express.js, TypeScript | RESTful API, authentication middleware, Razorpay order creation & cryptographic verification |
| **Database** | MongoDB Atlas (Mongoose ODM) | Cloud-hosted storage for users, membership plans, active subscriptions, and payment logs |
| **Payments** | Razorpay Standard Checkout (`INR`) | Order generation, UPI/Card/NetBanking checkout modal, HMAC-SHA256 signature verification |
| **Auth & Security** | JWT (`httpOnly` secure cookies), `bcryptjs`, Helmet, CORS | Stateless authentication, encrypted passwords, API rate-limiting and origin protection |

---

## 4. Core Functional Requirements

### 4.1 Landing Page & Brand Showcase (`/`)
* **Hero Section:** Full-bleed atmospheric showcase featuring the Apex Fitness Club interior, monogram logo (`AF`), editorial headline, and primary CTA directing to membership tiers.
* **Facilities & Experience Grid:** Highlights bespoke strength training equipment, thermal recovery/sauna suites, and private coaching.
* **Membership Tier Comparison:** Interactive display of the three subscription plans with clear feature breakdowns and savings callouts.

### 4.2 Authentication System (`/login`, `/register`, or Auth Modal)
* **Registration:** Users register using Full Name, Email, Phone Number (required for Razorpay prefill), and Password.
* **Login & Session Management:** Email/Password login issuing a signed JWT stored in an `httpOnly`, `SameSite=Strict` cookie.
* **Route Protection:** Middleware protecting `/dashboard` on the frontend and `/api/member/*` & `/api/payment/*` routes on the backend.

### 4.3 Membership Tiers & Subscription Logic
The system must support three predefined membership plans stored in MongoDB:

| Plan ID / Slug | Plan Title | Duration | Price (INR) | Key Inclusions |
| :--- | :--- | :--- | :--- | :--- |
| `monthly-access` | **Monthly Access** | 30 Days | ₹4,999 | Full gym floor access, luxury locker service, 1 body composition scan |
| `quarterly-transform` | **Quarterly Transformation** | 90 Days | ₹12,999 | All Monthly perks + 2 Personal Training sessions, thermal recovery lounge |
| `apex-black-annual` | **Apex Black VIP** | 365 Days | ₹39,999 | All Quarterly perks + unlimited guest passes, dedicated personal locker, nutritional blueprint |

* **Edge-Case Business Rules:**
  * If a user has **no active membership**, purchasing a plan sets `startDate = now` and `endDate = now + durationDays`.
  * If a user **already has an active membership**, purchasing a new plan extends `endDate` from their existing `endDate` (stacking duration) rather than overwriting remaining days.

### 4.4 Razorpay Payment Integration
1. **Order Creation (`POST /api/payment/create-order`):**
   * Authenticated user selects a plan (`planId`).
   * Backend fetches the authoritative price from MongoDB (never trust client-side price).
   * Backend creates a Razorpay order (`amount * 100` in paise, `currency: "INR"`) and saves a `pending` record in the `Payments` collection.
2. **Client Checkout:**
   * Frontend loads `https://checkout.razorpay.com/v1/checkout.js`.
   * Opens Razorpay modal customized with Apex branding (`#C5A059` theme color) and prefilled user name, email, and phone.
3. **Payment Verification (`POST /api/payment/verify`):**
   * On checkout success, frontend sends `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` to the backend.
   * Backend verifies authenticity using `crypto.createHmac('sha256', RAZORPAY_KEY_SECRET)`.
   * Upon valid signature: marks payment as `paid`, activates/extends the user's membership in MongoDB, and returns updated user state.

### 4.5 Member Dashboard (`/dashboard`)
* **Digital VIP Pass:** Displays user's name, membership tier badge (`APEX BLACK VIP` / `ACTIVE MEMBER`), validity dates, and a dynamically generated **QR Code** (encoding a signed member token/ID for front-desk check-in).
* **Subscription Tracker:** Visual progress bar showing days remaining and a quick "Renew / Upgrade Membership" trigger.
* **Billing & Invoices:** Clean dark table listing past Razorpay transactions (Date, Plan, Amount in ₹, Payment ID, Status) with printable/downloadable receipt view.

---

## 5. Database Schema Design (MongoDB Atlas)

### 5.1 `User` Collection
```typescript
{
  _id: ObjectId,
  name: String,              // Required
  email: String,             // Required, Unique, Lowercase
  phone: String,             // Required (10-digit Indian mobile)
  passwordHash: String,      // Required
  role: "member" | "admin",  // Default: "member"
  membership: {
    planSlug: String | null, // e.g., "apex-black-annual"
    planName: String | null,
    status: "active" | "expired" | "none", // Default: "none"
    startDate: Date | null,
    endDate: Date | null,
    qrToken: String | null   // Unique identifier for club entry QR
  },
  createdAt: Date,
  updatedAt: Date
}
```

### 5.2 `Plan` Collection
```typescript
{
  _id: ObjectId,
  slug: String,              // "monthly-access" | "quarterly-transform" | "apex-black-annual"
  title: String,
  durationDays: Number,      // 30 | 90 | 365
  priceINR: Number,          // 4999 | 12999 | 39999
  tagline: String,
  features: [String],
  isFeatured: Boolean        // True for 1-Year Apex Black VIP
}
```

### 5.3 `Payment` Collection
```typescript
{
  _id: ObjectId,
  userId: ObjectId,          // Ref: User
  planId: ObjectId,          // Ref: Plan
  razorpayOrderId: String,   // Required, Unique
  razorpayPaymentId: String, // Populated on success
  razorpaySignature: String, // Populated on success
  amountINR: Number,
  status: "created" | "paid" | "failed",
  createdAt: Date
}
```

---

## 6. API Endpoints Specification

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user, hash password, set JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user, set JWT cookie |
| `POST` | `/api/auth/logout` | Private | Clear JWT cookie |
| `GET` | `/api/auth/me` | Private | Return current authenticated user profile & membership status |
| `GET` | `/api/plans` | Public | Fetch all active membership tiers (1M, 3M, 1Y) |
| `POST` | `/api/payment/create-order` | Private | Create Razorpay order for selected `planSlug` |
| `POST` | `/api/payment/verify` | Private | Verify HMAC signature & activate/extend membership |
| `GET` | `/api/payment/history` | Private | Fetch logged-in user's transaction history |

---

## 7. Directory Structure (Monorepo)

```text
apex-fitness-club/
├── docs/
│   ├── PRD.md                     # This Product Requirements Document
│   └── DESIGN.md                  # Exported Google Stitch Design System
├── backend/
│   ├── src/
│   │   ├── config/db.ts           # MongoDB Atlas connection
│   │   ├── models/                # User.ts, Plan.ts, Payment.ts
│   │   ├── middleware/auth.ts     # JWT verification middleware
│   │   ├── routes/                # auth.ts, plans.ts, payment.ts
│   │   ├── utils/seedPlans.ts     # Auto-seed 1M, 3M, 1Y plans if empty
│   │   └── server.ts              # Express app entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── public/images/             # Luxury gym assets
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx           # Landing page + Pricing section
    │   │   ├── login/page.tsx     # Auth screen
    │   │   └── dashboard/page.tsx # Protected Member Dashboard
    │   ├── components/            # Navbar, PricingCard, RazorpayButton, QrPass
    │   ├── context/AuthContext.tsx
    │   └── lib/api.ts             # Axios/Fetch wrapper with credentials
    ├── .env.local.example
    └── package.json
```

---

## 8. Non-Functional & Security Requirements
1. **Payment Integrity:** Razorpay `RAZORPAY_KEY_SECRET` must strictly remain on the Express backend. Client-side callbacks alone must never grant membership access without backend HMAC signature verification.
2. **Responsive Luxury:** All layouts must adapt seamlessly from `1440px` desktop monitors down to `375px` mobile viewports without losing editorial typography hierarchy.
3. **Performance:** Next.js `next/image` optimization for high-resolution dark gym photography to maintain Lighthouse performance score $> 90$.
```

---

### Next Steps in Google Antigravity
1. Is `PRD.md` file ko aur apne Google Stitch se exported `DESIGN.md` ko apne project ke `docs/` folder mein save karein.
2. **Antigravity** mein Mobbin MCP enable karke agent ko command dein:
   > *"Read `docs/PRD.md` and `docs/DESIGN.md`. Initialize the `backend/` (Express + TypeScript + Mongoose + Razorpay) and `frontend/` (Next.js + TypeScript + Tailwind) monorepo step-by-step, starting with the database models, plan seeder, and authentication endpoints."*

Kya aap chahte hain ki main abhi aapke liye **Backend (`server.ts`, Models, Auth, aur Razorpay routes)** ka complete ready-to-run code generate kar doon?