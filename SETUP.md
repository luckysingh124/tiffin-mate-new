# TiffinMate: Setup and Project Guide

TiffinMate is a full-stack, multi-vendor marketplace for monthly home-style tiffins, built as a college project.

- **Tiffin services** (home kitchens) sign up, list their kitchen, plans and weekly menu, and run daily deliveries.
- **Students** compare kitchens near their college, subscribe monthly, pay by UPI and track their tiffin.
- A **system admin** monitors and moderates the whole platform.

All kitchens, people and payments in the demo data are fictional.

This one file explains everything: what the project does, how it's built, and how to run it on a fresh machine.

---

## Contents

1. [Quick start (5 minutes)](#1-quick-start-5-minutes)
2. [Requirements](#2-requirements)
3. [Step-by-step setup](#3-step-by-step-setup)
4. [Demo accounts](#4-demo-accounts)
5. [A guided demo tour](#5-a-guided-demo-tour)
6. [Features](#6-features)
7. [Live delivery tracking](#7-live-delivery-tracking)
8. [Payments (mock UPI and Razorpay)](#8-payments-mock-upi-and-razorpay)
9. [Tech stack and architecture](#9-tech-stack-and-architecture)
10. [Folder structure](#10-folder-structure)
11. [Data model (MongoDB)](#11-data-model-mongodb)
12. [Environment variables](#12-environment-variables)
13. [Scripts](#13-scripts)
14. [Pages and API routes](#14-pages-and-api-routes)
15. [Security notes](#15-security-notes)
16. [Troubleshooting](#16-troubleshooting)
17. [Known limits and next steps](#17-known-limits-and-next-steps)

---

## 1. Quick start (5 minutes)

```bash
cd tiffin-mate
npm install
cp .env.example .env.local      # then edit the two secrets (see section 3)

# Terminal 1: start MongoDB and keep it running
npm run db

# Terminal 2
npm run seed                    # load demo kitchens, students, payments…
npm run dev                     # open http://localhost:5180
```

On the login page, click **Try as Student**, **Try as Tiffin service** or **Try as Admin**. Those buttons need `NEXT_PUBLIC_DEMO_LOGINS=1` in `.env.local`.

---

## 2. Requirements

| Tool | Version | Notes |
| --- | --- | --- |
| Node.js | 22 or newer (tested on 26) | `node -v` to check |
| npm | comes with Node | |
| Internet | the first run only | `npm install`, the MongoDB binary download, Google fonts, food photos and map tiles |
| MongoDB | none to install | `npm run db` downloads and runs a real `mongod` for you |

**Optional:** Docker, as an alternative way to run MongoDB, or your own MongoDB or MongoDB Atlas URI.

---

## 3. Step-by-step setup

### 3.1 Install dependencies
```bash
npm install
```
npm may print `allow-scripts` warnings for install scripts it skipped. They're safe to ignore: the MongoDB binary downloads on the first `npm run db` instead.

### 3.2 Create your environment file
```bash
cp .env.example .env.local
```
Then open `.env.local` and set:
- `BETTER_AUTH_SECRET`: any long random string, e.g. the output of `openssl rand -hex 32`
- `MOCK_PAYMENT_SECRET`: another long random string
- `NEXT_PUBLIC_DEMO_LOGINS=1`: to show the one-click demo login buttons (good for presentations)

Everything else works with the defaults. Section 12 lists every variable.

### 3.3 Start the database (keep this terminal open)
```bash
npm run db
```
This runs a real MongoDB server on **localhost:27017**, with its data kept in `.data/db/` inside the project, so it survives restarts. Wait for `MongoDB ready at mongodb://127.0.0.1:27017/`.

Alternatives:
- **Docker:** `docker compose up -d` (uses `docker-compose.yml`, the same port).
- **Your own MongoDB or Atlas:** set `MONGODB_URI` in `.env.local` and skip `npm run db`.

### 3.4 Load the demo data
```bash
npm run seed
```
This **wipes the database** and loads 7 kitchens (one waiting for approval), students, subscriptions, payments, reviews and today's deliveries. Run it any time to reset the demo.

### 3.5 Run the app
```bash
npm run dev
```
Open **http://localhost:5180**.

### 3.6 Production build (optional)
```bash
npm run build
npm start          # also http://localhost:5180
```

### 3.7 Checks
```bash
npm test           # unit tests: subscription dates, money, payments, tracking
```

---

## 4. Demo accounts

Every demo account uses the password **`password123`**.

| Role | Email | Notes |
| --- | --- | --- |
| System admin | `admin@tiffinmate.test` | Full console |
| Tiffin service | `vendor1@kitchen.test` | Amma's Kitchen (approved, has subscribers and today's run) |
| Tiffin service | `vendor2@kitchen.test` … `vendor6@kitchen.test` | Other approved kitchens |
| Tiffin service | `vendor7@kitchen.test` | Hyderabadi Handi, **pending approval** |
| Student | `aarav@student.test` | Subscribed to Amma's Kitchen; **today's lunch is out for delivery** (live tracking demo) |
| Student | `diya@`, `kabir@`, `meera@`, `rohan@`, `sana@`, `ishaan@`, `tara@` … `@student.test` | Different kitchens and states (Ishaan is paused, Tara has an unpaid order) |

You can also create new accounts at `/signup`, as a Student or a Tiffin service. Admin accounts can't be created through sign-up; they come only from the seed script.

> Change these before putting the app anywhere public, and set `NEXT_PUBLIC_DEMO_LOGINS=0`.

---

## 5. A guided demo tour

**As a student**
1. **Home** (`/`): the green hero with area and search, "What are you craving?" categories, top-rated kitchens.
2. **Browse** (`/kitchens`): filter by veg, rating, meals or price; sort; tick **Compare** on 2–3 kitchens, then **Compare**.
3. **Kitchen page:** read the weekly menu, pick a plan (**SUBSCRIBE**), **Continue**.
4. **Checkout:** address, start date, notes, then **Pay**. On the UPI QR page, click **Simulate success**.
5. **My tiffin** (`/student`): today's meals with the delivery tracker. Tap a day in the 7-day strip to skip it; your month extends by a day.
6. **Track live:** opens the map with the rider moving towards your hostel.
7. **Subscriptions:** calendar, pause, resume, renew, cancel. **Payments:** receipts. **Reviews:** rate your kitchen.

**As a tiffin service**
1. **Today** (`/vendor`): today's numbers and the delivery run. **Start today's run**, assign a rider, then mark **Out for delivery** and **Delivered**.
2. **Live map:** every rider on the way, with ETAs.
3. **Menu & plans:** edit the 7-day menu grid; add, edit or hide plans.
4. **Subscribers**, **Earnings** (after commission), **Reviews** (reply publicly), **Kitchen profile** (with cover photo upload).
5. Sign up a new tiffin service to see onboarding and the "Under review" state.

**As the admin**
1. **Overview** (`/admin`): GMV, commission, active subscriptions, revenue chart, "Needs attention".
2. **Kitchens:** approve **Hyderabadi Handi**; reject or suspend with a note; Cards or Table view.
3. **Users:** ban or unban (a banned user is logged out and can't sign in).
4. **Subscriptions**, **Payments** (refund, Export CSV), **Reviews** (hide or unhide).

---

## 6. Features

### Public site
- Landing page:
  - green hero with an area picker and search
  - entry cards: Tiffin plans, Compare, For kitchens
  - a two-row cuisine carousel and top-rated kitchens
  - a "Run a home kitchen?" band with a real QR code to vendor sign-up
  - an area link grid
- Browse kitchens: URL-driven filters (search, area, cuisine, veg, meals, price, rating), sort, and image cards with rating and price.
- Kitchen page:
  - info card, "why students like it" cards
  - menu search, plans as menu rows with SUBSCRIBE
  - day-by-day weekly menu (today highlighted)
  - reviews with vendor replies
  - a sticky Continue bar
- Compare up to 3 kitchens side by side.
- Help page with searchable FAQs.
- Creative login and sign-up:
  - focus mode, an animated steel-dabba illustration labelled with real dishes on today's menu, live counts
  - a live "tiffin pass" or kitchen preview card as you type
  - show/hide password, Caps Lock warning, strength meter
  - optional demo quick-login buttons
- Light and dark themes (system, light or dark), responsive from 390px phones up.

### Students
- Subscribe in a cart-style checkout with saved addresses and a bill summary.
- Pay by UPI QR, UPI ID or test card (mock gateway), or through Razorpay.
- **Today** dashboard:
  - today's lunch and dinner with a delivery stepper
  - a **live tracking map**
  - a 7-day skip strip
- Skip any future day (the month extends), pause and resume (paused days are added back), cancel, and renew in the last 7 days.
- Payments history with printable receipts; unpaid links expire after 24 hours.
- Reviews (one per kitchen, editable) and profile (name, phone, college, password).

### Tiffin services (vendors)
- Guided kitchen setup, with drag-and-drop cover photo upload (JPEG, PNG or WebP, max 4 MB).
- Admin review before going live ("Under review", rejected or suspended with a note).
- **Today:** KPIs, the daily delivery run (generate, advance statuses, bulk actions, printable packing list), a **live rider map**, rider assignment and rider links.
- Menu & plans (a 7×2 weekly grid, "copy a day to all"; plans that have subscribers are hidden, not deleted).
- Subscribers (active, paused, ended), earnings after platform commission with a monthly chart, review replies.

### System admin
- Overview KPIs, a 30-day revenue chart, a "Needs attention" queue, recent activity.
- Kitchens: approve, reject, suspend or reinstate with notes; detail pages with plans, revenue and reviews.
- Users: search, filter by role, ban or unban with a reason (admins can't be banned).
- Subscriptions: filter, cancel. Payments: totals, refund (cancels the subscription), CSV export.
- Reviews moderation: hide or unhide; kitchen ratings recalculate.

---

## 7. Live delivery tracking

How a delivery moves: **Preparing → Out for delivery → Delivered** (or **Missed**).

**Try it with the demo data**
1. Log in as **`aarav@student.test`**. Today's lunch is already **out for delivery** with demo rider Ravi.
2. On **Today**, click **Track live**. You'll see:
   - the kitchen, the hostel and the rider on a map, with the route
   - the ETA and a timeline
   - a call button for the rider
3. In a **private/incognito window** (one browser keeps one login), log in as **`vendor1@kitchen.test`**. **Today** shows the **Live map** with every rider on the way, plus a list of student, rider, ETA and Live GPS or Simulated.

**As the kitchen, during a delivery run**
- On each row's **⋯** menu:
  - **Assign rider** gives the tiffin to a rider: name and phone, with recent riders as one-tap chips, and optionally all unassigned tiffins in the same meal.
  - **Copy rider link** copies the rider's private page to send them.
  - **Track** opens that delivery's map in a side panel.
  - **Mark missed**.
- Marking **Out for delivery** starts the clock for the ETA; **Delivered** records the time.
- **Kitchen profile → Use my current location** sets the kitchen's map pin. A kitchen without a pin shows a note instead of a map.

**Real GPS vs simulated**
- Each delivery has a private **rider link** (`/rider/<token>`). `npm run seed` prints the demo rider's link at the end. The kitchen copies it from the row menu ("Copy rider link") and sends it to the rider.
- On the rider's phone, that page has **Share my location**, **On the way** and **Delivered** buttons. With location shared, the map shows **Live GPS**.
  - Browsers only share location on `https://` or `localhost`. To test on a real phone, open the app through an HTTPS tunnel such as `ngrok http 5180`.
- With no rider phone, the rider is **simulated** along the route, starting when the tiffin went out (about 25 minutes from kitchen to hostel), so the demo always moves. A real GPS position less than a minute old takes over.
- Maps use OpenStreetMap tiles via Leaflet, so no API key is needed.

Who can see what: the student sees only their own deliveries, the kitchen only its own, and the admin all of them.

---

## 8. Payments (mock UPI and Razorpay)

**Default: `PAYMENT_PROVIDER=mock`**
- A realistic hosted checkout at `/pay/<id>`: a scannable UPI QR, UPI ID and card tabs.
- A **TEST MODE** panel with **Simulate success** and **Simulate failure**.
- Test cards: `4111 1111 1111 1111` succeeds and `4000 0000 0000 0002` is declined (any future expiry, any 3-digit CVV).
- No real money moves.

**Razorpay (test or live):** set these in `.env.local`, with no code changes:
```
PAYMENT_PROVIDER=razorpay
RAZORPAY_KEY_ID=rzp_test_…
RAZORPAY_KEY_SECRET=…
RAZORPAY_WEBHOOK_SECRET=…
```
Get the keys from dashboard.razorpay.com (Test mode) and point the webhook at `https://<your-domain>/api/payments/webhook`.

**How it's kept safe**
- Every confirmation is checked with an HMAC-SHA256 signature using a constant-time compare, the same scheme in mock and Razorpay modes.
- A payment can only be fulfilled once, so replays or duplicate webhooks can't double-credit.
- Amounts are stored as whole **paise** (no floating-point money).
- The platform keeps `PLATFORM_COMMISSION_PERCENT` (default 10%), and the rest is the vendor's payout. Both are recorded on each payment.

---

## 9. Tech stack and architecture

| Area | Technology |
| --- | --- |
| Framework | **Next.js 16** (App Router, Server Components, Route Handlers), **React 19**, **JavaScript** |
| Database | **MongoDB** with **Mongoose** models |
| Auth | **better-auth**: email and password, sessions, the admin plugin for roles and bans |
| Payments | Pluggable gateway: built-in mock UPI checkout, or **Razorpay** (`razorpay` SDK) |
| Maps | **Leaflet** with **react-leaflet** and OpenStreetMap tiles |
| Validation | **zod** on every API input |
| Client state | **Redux Toolkit** (compare tray); React Context (theme) |
| HTTP | **axios** for client calls to the route handlers |
| Styling | **Tailwind CSS v4** design tokens, **Geist** font, **lucide** icons |
| Notifications | **react-toastify** |
| QR codes | `qrcode` (UPI QR and vendor sign-up QR) |
| Dev database | `mongodb-memory-server` (runs a real `mongod` for `npm run db`) |

**How a request flows**
- **Pages:** Server Components read MongoDB directly and render HTML. Role-protected areas (`/student`, `/vendor`, `/admin`) check the session in their `layout.js` and redirect anyone else.
- **Mutations:** client components call our `/api/*` route handlers with axios. Every handler goes through a shared `route()` helper (`src/lib/api.js`). It connects to the database, checks the session and the role, blocks banned users, validates input with zod, and turns errors into JSON.
- **Ownership:** vendors and students can only read or change their own records, and every query is scoped by their user id.
- **Shared logic:** subscription date logic (skips, pause and resume, renewal windows, India timezone) and tracking maths are pure, unit-tested functions in `src/lib/`.

---

## 10. Folder structure

```
SETUP.md, README.md        this guide, short overview
.env.example               every setting, documented
docker-compose.yml         optional MongoDB via Docker
scripts/
  db.js                    runs MongoDB on localhost:27017 (data in .data/db)
  seed.js                  resets the database to demo data
docs/
  DESIGN.md                design system: tokens, components, recipes
  LAYOUT-SPEC.md           page layout spec
public/uploads/            vendor photo uploads (not committed)
src/
  app/
    (home)/                landing, kitchens, kitchen page, compare, help
    (auth)/                login, signup
    student/               student dashboard, checkout, tracking
    vendor/                tiffin service dashboard
    admin/                 system admin console
    pay/                   hosted checkout page
    rider/                 rider's location-sharing page
    api/                   route handlers: auth, student, vendor, admin, payments, track, rider
  components/
    ui.js, ui/            design-system primitives (buttons, tables, dialogs, menus, cards, hero)
    tracking/              live map, timeline, rider card
    student/               public and student components
    SiteHeader, SiteFooter, DashboardShell, AuthForm, PayButton
  lib/                     auth, db, session and role guards, money, subscription dates, payments, tracking, images
  models/                  Mongoose models
  store/                   Redux store (compare tray)
  context/                 theme provider
```

---

## 11. Data model (MongoDB)

Database `tiffinmate`:

| Collection | Holds |
| --- | --- |
| `user`, `account`, `session` | Accounts (managed by better-auth): role `student`, `vendor` or `admin`, banned flag, hashed passwords, sessions |
| `kitchens` | Vendor's kitchen: name, slug, area, address, location, cuisines, diet, cover photo, weekly menu, delivery slots, **status** (pending, approved, rejected, suspended), rating |
| `plans` | Kitchen plans: meals (lunch and/or dinner), diet, monthly price (paise), active |
| `subscriptions` | Student ↔ plan: a **snapshot of the plan** at purchase, start and end dates, skipped days, pause state, address, drop location, status |
| `payments` | Every attempt: amount, **commission and vendor payout snapshot**, provider order and payment ids (unique), status (created, paid, failed, refunded) |
| `deliveries` | One per subscription, date and meal: status, rider, timestamps, live location, tracking token |
| `reviews` | One per student per kitchen: rating, comment, vendor reply, hidden flag |

To inspect it, connect any MongoDB client (e.g. MongoDB Compass) to `mongodb://localhost:27017/tiffinmate` while `npm run db` is running.

---

## 12. Environment variables

All of these live in `.env.local`. Copy it from `.env.example`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://localhost:27017/tiffinmate` | Database connection |
| `BETTER_AUTH_SECRET` | (none, **required**) | Signs sessions; a long random string |
| `BETTER_AUTH_URL` | `http://localhost:5180` | The app's public URL (must match the address you open, or login fails with INVALID_ORIGIN) |
| `PAYMENT_PROVIDER` | `mock` | `mock` or `razorpay` |
| `MOCK_PAYMENT_SECRET` | (none, **required** for mock) | Signs mock payments |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | empty | Razorpay keys (only with `razorpay`) |
| `PLATFORM_COMMISSION_PERCENT` | `10` | Platform cut of each payment |
| `NEXT_PUBLIC_DEMO_LOGINS` | `0` | `1` shows the "Try as …" demo login buttons |

---

## 13. Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on **http://localhost:5180** |
| `npm run build` / `npm start` | Production build and server (port 5180) |
| `npm run db` | Runs MongoDB on localhost:27017 (keep it open) |
| `npm run seed` | **Resets** the database to demo data |
| `npm test` | Unit tests |

---

## 14. Pages and API routes

**Public:** `/`, `/kitchens`, `/kitchens/[slug]`, `/compare`, `/help`, `/login`, `/signup`

**Student (login required):** `/student`, `/student/subscriptions`, `/student/subscriptions/[id]`, `/student/subscribe/[planId]` (checkout), `/student/track/[deliveryId]`, `/student/payments`, `/student/payments/[id]` (receipt), `/student/reviews`, `/student/profile`

**Tiffin service:** `/vendor` (Today), `/vendor/menu` (Menu & plans), `/vendor/subscribers`, `/vendor/earnings`, `/vendor/reviews`, `/vendor/kitchen`

**Admin:** `/admin`, `/admin/kitchens`, `/admin/kitchens/[id]`, `/admin/users`, `/admin/subscriptions`, `/admin/payments`, `/admin/reviews`

**Other:**
- `/pay/[paymentId]`: hosted checkout
- `/rider/[token]`: the rider's location page
- `/dashboard`: sends each role to its home

**APIs:**
- `/api/auth/*`: better-auth
- `/api/student/*`: subscriptions, reviews
- `/api/vendor/*`: kitchen, menu, plans, deliveries, reviews, upload
- `/api/admin/*`: kitchens, users, subscriptions, payments and CSV export, reviews
- `/api/payments/*`: order, verify, mock/complete, webhook
- `/api/track/[deliveryId]`: live position, ETA and timeline (owner student, owner kitchen or admin)
- `/api/vendor/deliveries/live`: every rider on the way, for the kitchen's live map
- `/api/rider/[token]` and `/api/rider/[token]/location`: the rider page's data and GPS updates

---

## 15. Security notes

- **Roles are set on the server.** Public sign-up can only create students or vendors; a request that tries to set `role` is rejected. Admins come only from the seed script.
- **Every API route** checks the session and role, blocks banned users, validates input with zod, and scopes data to the caller.
  - Another user's ids return 404.
  - Vendors can't approve their own kitchen.
- **Payments:** HMAC signature checks with a constant-time compare, fulfilment that runs only once, integer paise, unpaid links that expire after 24h.
- **Uploads:**
  - The file type is checked from the file's own bytes (not its extension), with a 4 MB limit.
  - Files get random names, and names are validated strictly when served.
- **Login redirect:** `?next=` only accepts same-site paths, so it can't be used as an open redirect.
- **CSV export** neutralises spreadsheet formulas.
- **Rider links** are unguessable tokens that only work while the delivery is in progress.
- Demo-only items to change before going public: the seeded passwords, `NEXT_PUBLIC_DEMO_LOGINS`, and the secrets in `.env.local`.

---

## 16. Troubleshooting

| Problem | Fix |
| --- | --- |
| `MongoServerSelectionError` / `ECONNREFUSED 27017` | Start the database: `npm run db` (and keep that terminal open). |
| `npm run db` fails to download | It needs internet on the first run. Or use `docker compose up -d`, or set `MONGODB_URI` to your own MongoDB or Atlas. |
| Port 27017 already in use | You already have MongoDB running. Skip `npm run db`; the app uses it as long as `MONGODB_URI` points to it. |
| Port 5180 already in use | Stop the other app, or run `npx next dev -p 5190` and set `BETTER_AUTH_URL=http://localhost:5190`. |
| Login fails with "INVALID_ORIGIN" | `BETTER_AUTH_URL` must match the exact address in your browser (host and port). |
| Demo login buttons don't show | Set `NEXT_PUBLIC_DEMO_LOGINS=1` in `.env.local` and restart `npm run dev`. |
| Empty pages / no kitchens | Run `npm run seed`. |
| Photos or map tiles don't load | They come from the internet (images.unsplash.com and OpenStreetMap). Check your connection. |
| Rider "Share my location" does nothing on a phone | Browsers require HTTPS for location. Use an HTTPS tunnel (e.g. `ngrok http 5180`), or rely on the simulated rider. |

---

## 17. Known limits and next steps

- **Uploads** are stored on local disk (`public/uploads`). To deploy online, move them to object storage (e.g. Vercel Blob or S3).
- **Transactions:** better-auth and payment fulfilment write without MongoDB transactions, so a plain standalone `mongod` works. On a replica set or Atlas, they can be switched to transactions.
- **Email** (verification, receipts, support) isn't set up; the Help page says so.
- **Refunds** only record the status; the money itself is returned through the payment gateway.
- **Real-time updates** use polling (every few seconds), not WebSockets.
- **Plans** don't have their own photos (they use the kitchen's photo).
