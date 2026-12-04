# TiffinMate: Tiffin Marketplace for Students

A full-stack marketplace for monthly home-style tiffins, built as a college project. Home kitchens list their tiffin service, students compare kitchens near their college and subscribe, and a system admin monitors and moderates the platform. All kitchens, people and payments in the demo data are fictional.

## Roles

| Role | What they can do |
| --- | --- |
| **Student** | Browse and filter kitchens, compare up to 3 side by side, subscribe to a plan, pay by UPI QR, track today's delivery, skip days, pause/resume, renew, review kitchens, view receipts |
| **Tiffin service (vendor)** | Sign up and set up a kitchen (reviewed by admin before going live), manage plans and the weekly menu, see subscribers, run daily deliveries, track earnings after commission, reply to reviews |
| **System admin** | Platform KPIs and revenue, approve/reject/suspend kitchens, ban users, see all subscriptions and payments, refunds, moderate reviews |

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Route Handlers), React 19, JavaScript |
| Database | MongoDB with Mongoose |
| Auth | better-auth (email/password, sessions, admin plugin for roles and bans) |
| Payments | Pluggable gateway: built-in mock UPI QR checkout, or Razorpay test/live keys |
| Client state | Redux Toolkit (compare tray), React Context (theme) |
| HTTP | axios for client calls to the route handlers |
| Styling | Tailwind CSS v4 with light and dark themes |
| Notifications | react-toastify |

## Getting started

```bash
npm install
cp .env.example .env.local   # then set BETTER_AUTH_SECRET and MOCK_PAYMENT_SECRET to long random strings
npm run db                   # terminal 1: starts MongoDB on localhost:27017 (data in .data/db)
npm run seed                 # loads demo kitchens, students, subscriptions and payments
npm run dev                  # terminal 2: http://localhost:5180
```

`npm run db` downloads and runs a real `mongod`, so no MongoDB install or Docker is needed. If you prefer Docker: `docker compose up -d`. Any other MongoDB works too; point `MONGODB_URI` at it.

### Demo logins

All demo accounts use the password `password123`.

| Role | Email |
| --- | --- |
| Admin | `admin@tiffinmate.test` |
| Vendor | `vendor1@kitchen.test` … `vendor7@kitchen.test` (vendor 7's kitchen is waiting for approval) |
| Student | `aarav@student.test`, `diya@student.test`, `kabir@student.test`, … |

## Payments

`PAYMENT_PROVIDER=mock` (the default) runs a realistic hosted checkout with a scannable UPI QR and buttons to simulate success or failure. It uses the same HMAC-SHA256 signature check as Razorpay, so the verification path is identical.

To use Razorpay instead, set `PAYMENT_PROVIDER=razorpay` and fill in `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` from the Razorpay dashboard (Test mode). Point the webhook at `/api/payments/webhook`. No code changes are needed.

The platform keeps `PLATFORM_COMMISSION_PERCENT` (default 10%) of every payment; the rest is the vendor's payout. All amounts are stored as integer paise.

## Folder structure

```
scripts/            db.js (local MongoDB), seed.js (demo data)
src/app/(site)/     public pages: home, kitchens, kitchen detail, compare, login, signup
src/app/student/    student dashboard
src/app/vendor/     tiffin service dashboard
src/app/admin/      system admin console
src/app/pay/        hosted checkout page
src/app/api/        route handlers: auth, student, vendor, admin, payments
src/components/     UI primitives (ui.js), dashboard shell, header, forms
src/lib/            auth, db, session/role guards, money, subscription date logic, payments
src/models/         Mongoose models: Kitchen, Plan, Subscription, Payment, Review, Delivery
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 5180 |
| `npm run build` / `npm start` | Production build and server |
| `npm run db` | Local MongoDB on port 27017 |
| `npm run seed` | Reset the database to demo data |
| `npm test` | Unit tests (subscription dates, payment signatures) |

## Security notes

- Roles are set on the server: public sign-up can only create students or vendors, and admins come from the seed script.
- Every API route checks the session and role, and vendors and students can only touch their own records.
- Payment confirmation verifies an HMAC signature with a constant-time compare, and a payment can only be fulfilled once.
- The login redirect only accepts same-site paths.
