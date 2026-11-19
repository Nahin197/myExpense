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
- **Transactions Management**:
  - Live CRUD: Create, View, Edit, and Delete transactions persisted directly in PostgreSQL.
  - Multi-parameter filtering: Filter by Income/Expense, Category, Payment Method (Cash, Bank, Card, bKash, Nagad), and Date Range.
  - Live debounced search by title and note.
  - Dynamic sorting by Date (newest/oldest) and Amount (high/low).
  - Server-side pagination with custom limits and page navigation.
- **Category Management**:
  - View all system defaults and user-created custom categories.
  - Create and edit custom categories with color palette presets and icon tags.
  - Safe deletion: Prevents deleting categories that are associated with existing transactions.
- **Live Database Calculations**:
  - Total Balance, Total Income, Total Expenses, and Monthly Savings recalculate directly from PostgreSQL records.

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
