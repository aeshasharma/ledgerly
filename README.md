# LEDGERLY — Personal Finance Tracker

**Take Control of Your Money. Track Smarter. Save Better.**

LEDGERLY is a full-stack Personal Finance Tracker built with **React**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)** featuring a futuristic dark navy-blue and purple interface with neon yellow highlights.

## Features

- **Authentication & Security**:
  - Tabbed `LOGIN` & `SIGN UP` interface with show/hide password toggles, Forgot Password recovery flow, HMAC-signed math CAPTCHA with refresh button, JWT authentication (`HttpOnly` cookies + Bearer token), bcrypt password hashing, and Google OAuth 2.0 support.
  - Strict per-user data isolation across every database query and API route.
- **Main Dashboard**:
  - 4 colorful dynamic summary cards (`TOTAL BALANCE`, `MONTHLY INFLOW`, `MONTHLY OUTFLOW`, `SAVINGS RATE`).
  - `✨ SMART FINANCIAL INSIGHTS` section (`RECORD MONTHLY INCOME`, `BALANCED SPENDING`, `ACCOUNTS DIVERSIFICATION`, `SET A SAVINGS TARGET`).
  - Topbar with global search (`Ctrl + K`), `QUICK ADD` modal, Web Audio API UI sound toggle, live currency switcher (`USD`, `INR`, `EUR`, `GBP`), notifications center, and profile dropdown.
- **Full Financial Management**:
  - **Accounts**: Bank Account, Savings Account, Cash Wallet, Credit Card with automatic balance calculation and per-account transaction history.
  - **Transactions**: Income & Expense CRUD, predefined categories, search, multi-filter, sort, and upcoming bill scheduling (`Pay Now`).
  - **Budgets & Goals**: Category monthly limits with overspending alerts & progress bars; savings goals with milestone notifications and deposits.
  - **Analytics**: Real-data Recharts visualizations (Income vs Expense, Spending Trend, Category Pie, Cumulative Savings Growth, Cash Flow Analysis, Top Categories) across `7d`, `30d`, `This Month`, `Last Month`, `This Year`, and `Custom Date Range`.
  - **Calendar**: Monthly transaction & upcoming bills grid with clickable day inspector.
  - **Profile**: Avatar upload, personal details, currency preference, change password, notification preferences.

## Running Locally

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Configure `server/.env` (already initialized for local development; optionally set `MONGODB_URI` for an external MongoDB / MongoDB Atlas cluster and `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` for live Google OAuth 2.0).
   - If `MONGODB_URI` is left blank, LEDGERLY automatically launches an embedded persistent MongoDB instance storing data in `server/.mongodb-data`.
3. Start both backend (`:5000`) and frontend (`:5173`):
   ```bash
   npm run dev
   ```
4. Build production frontend bundle:
   ```bash
   npm run build
   ```
5. Run backend API integration tests:
   ```bash
   npm test
   ```
