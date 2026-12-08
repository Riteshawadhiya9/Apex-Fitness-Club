# Apex Fitness Club

An ultra-luxury private strength, conditioning, and recovery club web application built with **Next.js (App Router)**, **Express + TypeScript**, **MongoDB**, **Razorpay**, **Google Authentication**, and **Phone OTP Verification**.

---

## Key Features

- **Google Authentication (`@react-oauth/google` + `google-auth-library`)**: One-click **Continue with Google** sign-in and registration verified server-side via Google ID tokens and issued as HTTP-only JWT cookies.
- **Phone Number OTP Verification**:
  - Dedicated **Phone OTP** sign-in tab on `/auth`.
  - Inline phone number OTP verification during membership application (`/auth`) and in the Member Profile (`/dashboard`).
  - Pluggable SMS delivery supporting **Twilio**, **MSG91**, and a **Dev/Test Mode** fallback.
- **Razorpay Payment Integration**:
  - Server-side Razorpay order creation (`POST /api/payment/create-order`) and HMAC-SHA256 signature verification (`POST /api/payment/verify`).
  - Activates member subscriptions, generates unique member QR entry tokens, and records GST tax invoices.
- **Public Club Experience**:
  - `/` — Editorial flagship landing page
  - `/facilities` — Training zones, recovery suites, and diagnostics
  - `/schedule` — Interactive weekly small-group studio timetable with spot reservations
  - `/club` — Club manifesto, etiquette pillars, and Apex Fuel & Recovery Lounge menu
  - `/memberships` — Tiered membership plans (Monthly, Quarterly, Apex Black VIP) & privilege comparison matrix
  - `/contact` — Private concierge inquiry form, hours, and sanctuary location
- **Protected Member Dashboard (`/dashboard`)**:
  - Digital QR member pass, active membership status, performance tracker, GST invoice history, and profile management.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS, Framer Motion, Lucide React |
| **Backend** | Node.js, Express, TypeScript (`tsx`), Mongoose (MongoDB), JWT (`httpOnly` cookies), `bcryptjs` |
| **Auth** | Email/Password, Google OAuth 2.0 (`@react-oauth/google` & `google-auth-library`), Phone OTP |
| **Payments** | Razorpay Checkout & Server-Side Signature Verification |

---

## Project Structure

```text
Apex Fitness Club/
├── backend/                # Express + TypeScript API server
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── middleware/     # JWT cookie auth middleware
│   │   ├── models/         # User, Plan, Payment, PhoneOtp schemas
│   │   ├── routes/         # auth, plans, payment routes
│   │   └── utils/          # Plan seeding & SMS OTP utility
│   └── .env.example
├── frontend/               # Next.js App Router frontend
│   ├── src/
│   │   ├── app/            # Pages (/, /auth, /checkout, /club, /contact, /dashboard, /facilities, /memberships, /schedule)
│   │   ├── components/     # Navbar, Footer, SpotlightCard, EditorialReveal, etc.
│   │   ├── context/        # AuthContext (Email, Google OAuth, Phone OTP)
│   │   └── lib/            # API client helpers
│   └── .env.local.example
├── .gitignore
└── README.md
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** 18+ and **npm**
- **MongoDB** (Atlas or local instance)
- **Razorpay** test/live API keys
- **Google Cloud Console** OAuth 2.0 Web Client ID (with `http://localhost:3000` added to **Authorized JavaScript origins**)

### 2. Configure Environment Variables

Copy the example files and fill in your credentials (these `.env` files are ignored by `.gitignore`):

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.local.example frontend/.env.local
```

**`backend/.env`**
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Secret key for signing JWT auth cookies
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` — Razorpay API credentials
- `GOOGLE_CLIENT_ID` — Google OAuth 2.0 Web Client ID
- Optional: `TWILIO_*` or `MSG91_*` credentials for live SMS OTPs (defaults to Dev Mode if omitted)

**`frontend/.env.local`**
- `NEXT_PUBLIC_API_URL` — Backend URL (default: `http://localhost:5000`)
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` — Razorpay publishable key
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth 2.0 Web Client ID

### 3. Install & Run

**Backend (Port 5000):**
```bash
cd backend
npm install
npm run dev
```

**Frontend (Port 3000):**
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
