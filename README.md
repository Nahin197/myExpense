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
- **Monthly Budgets**:
  - Set category spending limits per month/year.
  - Automatically calculates actual spending vs. limit (`Remaining = Limit - Total Category Expenses`).
  - 3-tier visual status indicators:
    * **Normal (<80%)**: On Track (Emerald)
    * **Warning (80% - 99%)**: Near Limit (Amber)
    * **Exceeded (≥100%)**: Budget Exceeded (Rose)
  - Summary metrics: Total Allocated, Total Spent, Remaining Budget, Over-budget Alerts count.
- **Savings Goals**:
  - Target amount, current saved amount, deadline date, and optional description.
  - Dynamic progress tracking: `(Current Amount / Target Amount) * 100`.
  - Quick deposit flow to contribute funds toward goals.
  - Completion milestones and visual status badges.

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
