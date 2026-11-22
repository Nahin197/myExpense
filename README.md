# SpendWise – Personal Expense & Finance Tracker

SpendWise is a modern personal finance web application built to help users monitor daily income and expenses, manage budgets, track savings goals, and visualize spending habits with precision.

## Technology Stack

- **Framework**: Next.js 16 (App Router, JavaScript)
- **UI & Styling**: React 19, Tailwind CSS v4, Lucide React icons
- **Data Visualization**: Recharts
- **Database & ORM**: PostgreSQL (Neon) with Prisma ORM 6.19
- **Authentication**: Secure Session Management / bcryptjs / jose JWT / Route Protection Middleware
- **Deployment Target**: Vercel & Neon Cloud

---

## Application Showcase

| Financial Dashboard & Real-Time Summary | Savings Goals & Milestone Tracking |
| :---: | :---: |
| ![SpendWise Dashboard](./public/screenshots/dashboard.png) | ![SpendWise Savings Goals](./public/screenshots/savings-goals.png) |

<p align="center">
  <b>Annual Financial Analytics & CSV Data Export</b><br />
  <img src="./public/screenshots/reports-analytics.png" alt="SpendWise Reports & Analytics" width="95%" />
</p>

---

## Project Architecture

```
expense/
├── app/
│   ├── globals.css                # Global styles, Tailwind v4 imports, theme variables
│   ├── layout.js                  # Root layout with ThemeProvider, AuthProvider, and font variables
│   ├── page.js                    # Server Component page shell with Suspense boundary
│   ├── login/
│   │   └── page.js                # Secure Sign-in page
│   ├── register/
│   │   └── page.js                # User registration page
│   └── api/                       # REST API Route Handlers
│       ├── auth/                  # Registration, login, logout, session
│       ├── transactions/          # GET (paginated/filtered), POST, PUT, DELETE
│       ├── categories/            # GET (system + custom), POST, PUT, DELETE
│       ├── budgets/               # GET (with dynamic expense spending), POST, PUT, DELETE
│       ├── savings-goals/         # GET, POST, PUT, DELETE
│       ├── dashboard/             # Live database summary cards & analytics charts
│       └── reports/               # Monthly, category, and CSV export
├── components/
│   ├── ui/                        # Reusable base UI components (Button, Card, Badge, Input, Modal)
│   ├── layout/                    # Responsive Sidebar & Header with dynamic user context
│   ├── categories/                # Custom Categories view, color palette picker, add/edit modal
│   ├── transactions/              # Full transaction table, debounced search, filters, pagination, edit modal
│   ├── budgets/                   # Monthly budgets management, progress bars, 3-tier warning indicators
│   ├── savings/                   # Savings goals cards, target milestones, deposit modal
│   ├── reports/                   # Financial analytics, Recharts graphs, CSV export center
│   ├── settings/                  # User profile, cloud database connection health, theme switch
│   └── dashboard/                 # Live Dashboard Client, Recharts, summary cards, modals
├── context/
│   ├── AuthContext.js             # User session, login, register, and logout state
│   └── ThemeContext.js            # Light/Dark mode state and persistence
├── lib/
│   ├── auth.js                    # JWT session creation, validation, password hashing
│   ├── prisma.js                  # Singleton Prisma Client for PostgreSQL
│   └── utils.js                   # Class merging (cn), currency and date formatting
├── middleware.js                  # Edge Route Protection & Authentication Guard
├── prisma/
│   ├── schema.prisma              # PostgreSQL schema with User, Category, Transaction, Budget, SavingsGoal
│   └── seed.mjs                   # Database seed script for default categories
├── .env.example                   # Environment variable template
└── package.json
```

---

## Features Implemented

### Phase 1 & 2: Architecture & Live Database
- **Neon PostgreSQL & Prisma ORM**: All private records strictly partitioned by `userId`. Money amounts stored as `Decimal(12, 2)` to eliminate floating-point calculation inaccuracies.
- **Category Seed**: 16 standard income and expense categories loaded in database.

### Phase 3: Authentication & Route Protection
- **Registration & Login**: Secure password hashing with `bcryptjs`, cryptographically signed JWT sessions via `jose` in HTTP-only cookies.
- **Edge Middleware**: Protects dashboard routes and redirects unauthorized visitors.

### Phase 4: Transaction & Category Management
- **Transactions Management**: Live CRUD, multi-parameter filtering (type, category, payment method, date range), live debounced search, dynamic sorting, server-side pagination, edit and delete actions.
- **Category Management**: View defaults + create/edit custom categories with colors and icons, deletion protection for categories linked to active transactions.

### Phase 5: Budget & Savings Goals Management
- **Monthly Budgets**: Category limits, spending vs limit, 3-tier warning indicators (<80% Normal, 80-99% Warning, ≥100% Exceeded), remaining budget calculation.
- **Savings Goals**: Target amounts, current saved amounts, quick deposit flow, completion milestones, deadline tracking.

### Phase 6: Financial Reports, Analytics & CSV Export
- **Financial Analytics & Multi-Charts**:
  - Annual Income vs. Expense comparison across 12 months (Recharts Bar Chart).
  - Monthly Net Savings Trajectory trendline (Recharts Line Chart).
  - Expense Category Distribution with percentage share and colored indicators (Recharts Pie Chart).
- **Annual Key Performance Indicators**:
  - Annual Total Income, Annual Total Outflow, Net Savings, Average Monthly Spending, and Top Expense Category.
- **Transaction Records CSV Export**:
  - Export transactions with date-range filtering (Start Date to End Date) and record type filtering (All / Expenses Only / Income Only).
  - Securely exports only the authenticated user's records.
- **Account Settings & Preferences**:
  - Profile identity overview, password security status, Neon PostgreSQL connection health, and theme switching.

### Phase 7: Automated Testing & Verification
- **Automated API Smoke Test Suite (`tests/api-smoke.mjs`)**:
  - End-to-end integration verification across all 17 REST API endpoints.
  - Covers user registration, session extraction, transaction CRUD, dynamic filtering, category protection, budget calculations, savings goals deposits, and streaming CSV export.
- **Playwright E2E Test Suite (`tests/e2e/spendwise.spec.js`)**:
  - Browser tests for login, registration, dashboard rendering, responsive mobile views, and route protection guards.

### Phase 8: Production Deployment Ready
- Configured for 1-click deployment on **Vercel** with **Neon Cloud PostgreSQL**.
- `postinstall` hook runs `prisma generate` seamlessly during Vercel builds.

---

## Testing

SpendWise includes an automated API verification suite that runs against the active database:

```bash
# Run the 9-suite REST API smoke tests
npm run test:api

# Run the Playwright browser E2E tests
npm run test:e2e
```

---

## Vercel Deployment Guide

Deploying SpendWise to Vercel with Neon PostgreSQL takes under 3 minutes:

### 1. Push Code to GitHub
Ensure your repository is pushed to GitHub (e.g. `https://github.com/Nahin197/myExpense.git`).

### 2. Import into Vercel
1. Go to [vercel.com](https://vercel.com) and log in.
2. Click **"Add New..."** > **"Project"**.
3. Import your `myExpense` repository.
4. Framework Preset will automatically detect **Next.js**.

### 3. Configure Environment Variables
In Vercel's Project Settings > **Environment Variables**, add:
- `DATABASE_URL`: Your Neon PostgreSQL pooled connection string (e.g., `postgresql://spendwise_owner:xxx@ep-xxx-pooler.ap-southeast-1.aws.neon.tech/spendwise?sslmode=require&channel_binding=require`)
- `JWT_SECRET`: A secure random secret string (at least 32 characters long)
- `NEXT_PUBLIC_APP_URL`: Your production Vercel domain (e.g. `https://my-expense-tracker.vercel.app`)

### 4. Deploy
Click **Deploy**. Vercel will run:
- `postinstall: prisma generate` (automatically creates the Prisma engine)
- `next build` (builds the Next.js App Router application with zero errors)

Once deployed, your full-stack SpendWise application is live on your production URL.

---

## Getting Started Locally

```bash
# 1. Install Dependencies
npm install

# 2. Push Schema to Neon Database (if not done yet)
npm run db:push

# 3. Seed Default Categories (if not done yet)
npm run db:seed

# 4. Start Development Server
npm run dev

# 5. Build for Production
npm run build
npm start
```
