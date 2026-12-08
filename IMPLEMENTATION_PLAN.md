# Apex Fitness Club â€” Implementation Plan

> **Architecture:** Next.js (App Router, TypeScript, Tailwind CSS v4, Framer Motion, Lenis) + Node.js / Express (TypeScript, Mongoose, JWT `httpOnly` cookies, Razorpay)
> **Design System:** Obsidian Black (`#0A0A0A`), Matte Charcoal (`#141416`), Elevated Charcoal (`#1B1B1D`), Champagne Gold (`#C5A059`), Warm Amber Glow (`#E5C17B`), `Cinzel` + `Plus Jakarta Sans` + `Source Code Pro`, `1px` hairline borders.

---

## Phase 1: Database & Backend API (`backend/`)

### 1.1 Environment & Database Connection
- [x] Create `backend/src/config/db.ts` to connect to MongoDB Atlas via `MONGODB_URI` with connection error handling and graceful shutdown.
- [x] Validate required environment variables (`MONGODB_URI`, `JWT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `CLIENT_URL`) on startup.

### 1.2 Mongoose Models (`backend/src/models/`)
- [x] **`User.ts`**:
  - Fields: `name` (String, required), `email` (String, required, unique, lowercase), `phone` (String, required), `passwordHash` (String, required), `role` (`"member" | "admin"`, default `"member"`).
  - Embedded `membership` subdocument: `planSlug` (`String | null`), `planName` (`String | null`), `status` (`"active" | "expired" | "none"`, default `"none"`), `startDate` (`Date | null`), `endDate` (`Date | null`), `qrToken` (`String | null`).
  - Timestamps (`createdAt`, `updatedAt`).
- [x] **`Plan.ts`**:
  - Fields: `slug` (String, unique: `"monthly-access" | "quarterly-transform" | "apex-black-annual"`), `title` (String), `durationDays` (Number: `30 | 90 | 365`), `priceINR` (Number: `4999 | 12999 | 39999`), `tagline` (String), `features` (`[String]`), `isFeatured` (Boolean).
- [x] **`Payment.ts`**:
  - Fields: `userId` (`ObjectId`, ref `User`, required), `planId` (`ObjectId`, ref `Plan`, required), `razorpayOrderId` (String, required, unique), `razorpayPaymentId` (String), `razorpaySignature` (String), `amountINR` (Number, required), `gstin` (String, optional), `status` (`"created" | "paid" | "failed"`, default `"created"`), `createdAt` (Date).

### 1.3 Plan Seeder (`backend/src/utils/seedPlans.ts`)
- [x] Implement idempotent seeder inserting the 3 canonical membership tiers if the `Plan` collection is empty:
  - **Monthly Access** (`monthly-access`, 30 days, `₹4,999`, `isPopular: false`)
  - **Quarterly Transformation** (`quarterly-transform`, 90 days, `₹12,999`, `isPopular: false`)
  - **Apex Black VIP** (`apex-black-annual`, 365 days, `₹39,999`, `isPopular: true`)
- [x] Invoke seeder automatically after MongoDB connection is established in `server.ts`.

### 1.4 Auth Middleware & Endpoints (`backend/src/middleware/auth.ts`, `backend/src/routes/auth.ts`)
- [x] Implement `requireAuth` middleware reading the signed JWT from `req.cookies.apex_token`, verifying it with `JWT_SECRET`, and attaching `req.user` (excluding `password`).
- [x] Implement `POST /api/auth/register`: validate inputs (`name`, `email`, `phone`, `password`), hash password with `bcryptjs` (12 salt rounds), save user, issue `httpOnly`, `SameSite=Strict` (or `Lax` for local cross-port dev), `Secure` (in production) JWT cookie.
- [x] Implement `POST /api/auth/login`: verify email & password via `bcryptjs.compare`, issue JWT `httpOnly` cookie, return sanitized user profile.
- [x] Implement `POST /api/auth/logout`: clear the JWT cookie.
- [x] Implement `GET /api/auth/me` (Protected): return current authenticated user profile and live membership status (automatically marking `"expired"` if `endDate < now`).

### 1.5 Plans & Razorpay Payment Endpoints (`backend/src/routes/plans.ts`, `backend/src/routes/payment.ts`)
- [x] Implement `GET /api/plans` (Public): return all active plans sorted by `durationDays` ascending.
- [x] Implement `POST /api/payment/create-order` (Protected):
  - Accept `planSlug` (and optional `gstin` / `preferredStartDate`).
  - Look up authoritative `priceINR` from `Plan` collection (never trust client price).
  - Create Razorpay order (`amount: priceINR * 100` in paise, `currency: "INR"`, `receipt`).
  - Persist a `Payment` document with `status: "created"`.
  - Return `{ orderId, amount, currency, keyId }` to client.
- [x] Implement `POST /api/payment/verify` (Protected):
  - Accept `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`.
  - Compute expected HMAC-SHA256 digest using `crypto.createHmac("sha256", RAZORPAY_KEY_SECRET)` over `${razorpay_order_id}|${razorpay_payment_id}` and compare using `crypto.timingSafeEqual`.
  - On valid signature: mark `Payment` as `"paid"`, save `razorpayPaymentId` and `razorpaySignature`.
  - Apply membership stacking business rule on `User`:
    - If no active membership (or `endDate <= now`): `startDate = now`, `endDate = now + durationDays`.
    - If active membership exists (`endDate > now`): preserve `startDate` and extend `endDate = existingEndDate + durationDays`.
    - Set `status = "active"`, `planSlug`, `planName`, and generate/preserve a unique signed `qrToken` (e.g., `AF-BLK-...` / HMAC token).
  - Return updated user profile & payment confirmation.
- [x] Implement `GET /api/payment/history` (Protected): return logged-in user's `Payment` records populated with plan title, sorted newest first.

### 1.6 Phase 1 Verification
- [x] Verify `npm run build` (`tsc`) passes with zero errors.
- [ ] Test all endpoints (`/api/health`, `/api/plans`, `/api/auth/*`, `/api/payment/*`) and verify cookie handling and HMAC verification.

---

## Phase 2: Luxury Motion System & Core UI Components (`frontend/`)

### 2.1 Smooth Scroll & Motion Primitives (`frontend/src/components/providers/` & `frontend/src/components/ui/`)
- [x] **`SmoothScrollProvider.tsx`**: Client wrapper initializing `Lenis` smooth scrolling with luxury damping/lerp (`lerp: 0.08`, `smoothWheel: true`) and syncing with `requestAnimationFrame`.
- [x] **`LuxuryCursor.tsx`**: Custom precision reticle cursor (desktop pointer devices only, respecting `prefers-reduced-motion` and touch devices):
  - Default state: `6px` solid `#C5A059` center dot + `34px` `1px solid rgba(197, 160, 89, 0.6)` outer ring with weighted spring physics (`stiffness: 180, damping: 24, mass: 0.5`).
  - `data-cursor="magnetic"`: expands ring to `54px` with subtle gold tint around interactive buttons and navigation links.
  - `data-cursor="inspect"`: expands ring to `68px` with centered `9px` wide-tracked uppercase label (`VIEW` / `SELECT`) on facility cards, coach portraits, and imagery.
- [x] **`EditorialReveal.tsx`**: Overflow-hidden masked slide-up text/element reveal using Framer Motion (`[0.22, 1, 0.36, 1]` cubic-bezier).
- [x] **`SpotlightCard.tsx`**: Matte charcoal (`#141416`) card container with `1px` hairline border (`border-champagne-gold/25`) and cursor-tracking radial champagne-gold spotlight (`rgba(197, 160, 89, 0.12)`) on hover.

### 2.2 Shared Layout & Navigation (`frontend/src/components/layout/`)
- [x] **`Navbar.tsx`**: Sticky `backdrop-blur-md bg-obsidian-black/75 border-b border-champagne-gold/25` header matching Stitch exports:
  - Left: `AF` monogram box (`border-champagne-gold/60`) + `APEX FITNESS CLUB` wordmark.
  - Center: `Home` (`/`), `Facilities` (`/facilities`), `Memberships` (`/memberships`) links with `data-cursor="magnetic"`.
  - Right: `Member Login` (`/auth`) + gold-bordered `Join Club` (`/memberships`) CTA + responsive mobile drawer.
- [x] **`Footer.tsx`**: Minimal obsidian-black footer with `1px` gold hairline top border (`AF / APEX FITNESS CLUB â€¢ WORLI SEA FACE, MUMBAI`) and links to `Memberships`, `Member Portal`, and `Dashboard`.

### 2.3 API Client & Auth Context (`frontend/src/lib/`, `frontend/src/context/`)
- [x] Create `frontend/.env.local.example` with `NEXT_PUBLIC_API_URL=http://localhost:5000` and `NEXT_PUBLIC_RAZORPAY_KEY_ID`.
- [x] **`frontend/src/lib/api.ts`**: Typed `fetch` wrapper with `credentials: "include"`, base URL from `NEXT_PUBLIC_API_URL`, and unified error parsing.
- [x] **`frontend/src/context/AuthContext.tsx`**: Client provider holding `user`, `loading`, `refreshUser()`, `login()`, `register()`, `logout()` synced with `/api/auth/me`.
- [x] Wrap `frontend/src/app/layout.tsx` with `SmoothScrollProvider`, `LuxuryCursor`, `Navbar`, `Footer`, and `AuthProvider`.

### 2.4 Phase 2 Verification
- [x] Verify `npm run build` passes cleanly with zero TypeScript or ESLint errors.

---

## Phase 3: Public Pages (`frontend/`)

### 3.1 Landing Page (`frontend/src/app/page.tsx`)
Matches `apex_fitness_club_landing/code.html`:
- [x] **Hero Section**: Full-bleed dark-stone gym showcase (`frontend/public/images/apex-hero.jpg` with graceful atmospheric fallback & scroll parallax), gradient scrims, eyebrow (`PRIVATE SANCTUARY â€¢ MUMBAI â€¢ LIMITED TO 300 MEMBERS`), `ELEVATE YOUR STANDARD.` (`display-xl` `Cinzel`), editorial copy, `Explore Memberships` primary CTA, and `Tour Facilities` glassmorphic CTA.
- [x] **Philosophy Strip (`#philosophy`)**: 3-column architectural metrics strip (`300` Member Cap, `18,000 SQ FT` Monolithic Floor, `05:00 â€” 23:00` Private Access) with `1px` hairline dividers and `tabular-nums`.
- [x] **Facilities Showcase (`#facilities`)**: 3-card `SpotlightCard` grid (*The Iron Sanctuary*, *Thermal & Cryo Recovery*, *Performance Diagnostics Lab*) with `data-cursor="inspect"` imagery and `1px` hairline borders, plus link to `/facilities`.
- [x] **Membership Preview Teaser**: Architectural CTA banner leading into `/memberships`.

### 3.2 Facilities & Private Coaching Page (`frontend/src/app/facilities/page.tsx`)
Matches `facilities_private_coaching/code.html`:
- [x] **Hero Banner**: `ENGINEERED FOR PEAK PERFORMANCE` (`18,000 SQ FT Architectural Sanctuary â€¢ Capped at 300 Members`).
- [x] **Zones Showcase**: 3 alternating 12-column split rows (`01 / STRENGTH & CONDITIONING â€” The Iron Sanctuary`, `02 / CONTRAST THERAPY â€” Thermal & Cryo Recovery Suite`, `03 / CLINICAL BIOMETRICS â€” Performance Diagnostics Lab`) with `4/3` framed imagery (`data-cursor="inspect"`) and gold-checked spec lists.
- [x] **Elite Coaching Roster**: 3-column roster (`Vikram Deshmukh`, `Ananya Rao`, `Kabir Malhotra`) with monochrome `3/4` portraits, gold hairline borders, specialization badges, and magnetic `Book Private Assessment` CTAs linking to `/auth`.

### 3.3 Private Memberships Page (`frontend/src/app/memberships/page.tsx`)
Matches `private_memberships/code.html`:
- [x] **Page Header**: `PRIVATE MEMBERSHIPS` with privilege indicator pill (`All-Access Privileges Included` â€¢ `Prices Inclusive of GST`).
- [x] **3 Interactive Tier Cards**: `SpotlightCard` with `data-cursor="inspect"` (`SELECT`) and `1px` hairline borders:
  - `01 / MONTHLY ACCESS` (`monthly`) â€” 1 Month (`â‚¹4,999 / month`, 30 Days)
  - `02 / QUARTERLY TRANSFORMATION` (`quarterly`) â€” 3 Months (`â‚¹12,999 / 3 months`, 90 Days, `Save â‚¹2,000` badge)
  - `03 / APEX BLACK VIP` (`annual`) â€” 1 Year (`â‚¹39,999 / year`, 365 Days, `Most Exclusive` badge, `elevated-charcoal` surface + `#C5A059` gold border + `gold-glow`)
- [x] **Plan Selection Routing & Comparison Matrix**: Clicking `Select Plan` / `Join Apex Black` routes to `/checkout?plan=monthly|quarterly|annual`, plus minimalist Membership Privileges Comparison Matrix below the cards.

### 3.4 Phase 3 Verification
- [x] Responsive rendering across `1440px` desktop and `375px` mobile viewports.
- [x] Verify `npm run build` passes cleanly.

---

## Phase 4: Auth, Checkout & Protected Member Dashboard (`frontend/`)

### 4.1 Member Portal / Auth Page (`frontend/src/app/auth/page.tsx`)
Matches `member_login_application/code.html` (also support `/login` redirect or alias if needed):
- [x] **Split-Screen Architectural Layout**:
  - Left 6-col atmospheric image panel with `AF` monogram and gold quote (*â€œDISCIPLINE IS ARCHITECTURAL. EVERY REP BUILDS THE MONUMENT.â€*).
  - Right 6-col `matte-charcoal` form card with accessible horizontal tabs: **Sign In** and **Apply for Membership**.
- [x] **Sign In Form**: Email + Password wired to `POST /api/auth/login`, inline error banner (`#FF5449`), loading state, and redirect to `/dashboard` or `redirect` query param.
- [x] **Apply for Membership (Register) Form**: Full Name, Email, Phone Number (`+91` validation), Create Password wired to `POST /api/auth/register`, then redirects to `/dashboard` or `redirect` query param.

### 4.2 Razorpay Checkout Flow (`frontend/src/app/checkout/page.tsx`)
Matches `membership_checkout/code.html`:
- [x] **Route Guard**: Redirect unauthenticated users to `/auth?redirect=/checkout?plan=<slug>`.
- [x] **Minimalist Distraction-Free Header**: `AF` monogram + `Secure Encrypted Checkout` lock badge.
- [x] **Left Column (7 cols) â€” Member Details & Billing**: Prefilled authenticated Name, Email, Phone, Preferred Start Date, and optional Corporate GSTIN (`font-mono`).
- [x] **Right Column (5 cols) â€” Order Summary & Razorpay Trigger**:
  - Selected tier breakdown (`Base Membership Fee` + `18% GST` = `Total Payable` in `tabular-nums`).
  - Inclusion checklist + payment method indicators (`UPI`, `Card`, `NetBanking`).
  - **`Proceed to Pay â‚¹... via Razorpay`** button:
    1. Dynamically loads `https://checkout.razorpay.com/v1/checkout.js`.
    2. Calls `POST /api/payment/create-order` with `planSlug` and `gstin`.
    3. Opens Razorpay Checkout modal themed with `#C5A059` and prefilled member details.
    4. On payment success, calls `POST /api/payment/verify`, refreshes `AuthContext`, and redirects to `/dashboard?welcome=1`.

### 4.3 Protected Member Dashboard (`frontend/src/app/dashboard/page.tsx`)
Matches `member_dashboard/code.html`:
- [x] **Route Protection**: Redirect unauthenticated visitors to `/auth?redirect=/dashboard`.
- [x] **Sidebar Navigation**: Persistent left rail (`Overview`, `My Membership`, `Billing & Invoices`, `Profile`) + member identity footer (`Member ID`, `Sign Out` button).
- [x] **Digital VIP Pass Card (7 cols)**:
  - Active/Expired/None status indicator dot (`#4ADE80` when active), tier badge (`APEX BLACK â€” ACTIVE`), member name, monospace ID, `Valid Until` date, and guest pass status.
  - Dynamically rendered high-contrast **Digital QR Check-In Pass** SVG encoding the member's signed `qrToken` (using `qrcode` or deterministic SVG QR matrix).
- [x] **Membership Progress & Countdown Card (5 cols)**:
  - Live days remaining counter (`tabular-nums`), percentage progress bar (`champagne-gold` â†’ `warm-amber-glow`), renewal/start metadata, and `Upgrade / Renew Plan` CTA linking to `/memberships`.
  - Empty state when `membership.status === "none"` prompting the user to select a membership tier.
- [x] **Recent Transactions Table (`#billing`)**:
  - Fetches live history from `GET /api/payment/history`.
  - Columns: `Date`, `Plan Name`, `Amount (â‚¹)`, `Payment ID` (`Source Code Pro` `mono-md`), `Status` badge (`Paid` / `Created` / `Failed`), and printable/downloadable receipt action.

### 4.4 Phase 4 Verification
- [x] Frontend `npm run build` exits 0 — all 7 routes compiled.`r`n- [ ] End-to-end verification (requires Phase 1 backend): Register â†’ Select Plan â†’ Razorpay Checkout (Test Mode) â†’ HMAC Verification â†’ Dashboard VIP Pass + QR + Ledger update â†’ Logout â†’ Re-login.
- [ ] Final `npm run build` on both `frontend/` and `backend/` passing with zero errors.


