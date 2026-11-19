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
│   ├── page.js                    # Authenticated Master Dashboard
│   ├── login/
│   │   └── page.js                # Secure Sign-in page
│   ├── register/
│   │   └── page.js                # User registration page
│   └── api/                       # REST API Route Handlers
│       ├── auth/
│       │   ├── register/route.js     # User registration endpoint
│       │   ├── login/route.js        # Authentication & session creation
│       │   ├── logout/route.js       # Clear session cookie
│       │   └── session/route.js      # Current authenticated user session
│       ├── transactions/
│       │   ├── route.js              # GET (paginated/filtered), POST
│       │   └── [id]/route.js         # GET, PUT, DELETE single transaction
│       ├── categories/
│       │   ├── route.js              # GET (default + custom), POST
│       │   └── [id]/route.js         # PUT, DELETE category
│       ├── budgets/
│       │   ├── route.js              # GET (with actual spending), POST
│       │   └── [id]/route.js         # PUT, DELETE budget
│       ├── savings-goals/
│       │   ├── route.js              # GET (with progress), POST
│       │   └── [id]/route.js         # PUT, DELETE savings goal
│       ├── dashboard/
│       │   ├── summary/route.js      # Dynamic database summary cards
│       │   └── analytics/route.js    # Monthly trend & category analytics
│       └── reports/
│           ├── monthly/route.js      # 12-month breakdown
│           ├── category/route.js     # Category-wise metrics
│           └── export/route.js       # Filtered CSV export generator
├── components/
│   ├── ui/                        # Reusable base UI components
│   │   ├── Button.js              # Multi-variant button component
│   │   ├── Card.js                # Card containers with header, content, and footer
│   │   ├── Badge.js               # Status and category badges
│   │   ├── Input.js               # Accessible input and select components
│   │   └── Modal.js               # Dialog overlay with backdrop and escape handling
│   ├── layout/
│   │   ├── Sidebar.js             # Responsive collapsible navigation with user info & logout
│   │   └── Header.js              # Top navigation bar with theme toggler, user greeting, and actions
│   └── dashboard/
│       ├── SummaryCards.js        # Net Balance, Income, Expenses, Monthly Savings cards
│       ├── IncomeExpenseChart.js  # Recharts dual bar chart for monthly comparisons
│       ├── CategoryPieChart.js    # Recharts donut chart for category distribution
│       ├── RecentTransactions.js  # Transaction table with search, filter, and delete
│       ├── BudgetProgress.js      # Category budget health bars with warning levels
│       ├── SavingsGoalList.js     # Savings targets with progress percentages
│       └── AddTransactionModal.js # Interactive form to record new transactions
├── context/
│   ├── AuthContext.js             # User session, login, register, and logout state
│   └── ThemeContext.js            # Light/Dark mode state and persistence
├── lib/
│   ├── auth.js                    # JWT session creation, validation, password hashing
│   ├── prisma.js                  # Singleton Prisma Client for PostgreSQL
│   ├── utils.js                   # Class merging (cn), currency and date formatting
│   └── mock-data.js               # Seed categories and initial records
├── middleware.js                  # Edge Route Protection & Authentication Guard
├── prisma/
│   ├── schema.prisma              # PostgreSQL schema with User, Category, Transaction, Budget, SavingsGoal
│   └── seed.mjs                   # Database seed script for default categories
├── .env.example                   # Environment variable template
└── package.json
```

---

## Authentication & Security (Phase 3)

1. **User Registration** (`/register`):
   - Full name, valid email, password (min 6 characters), and password confirmation.
   - Secure server-side hashing with `bcryptjs`.
   - Prevents duplicate email signups.
   - Automatically issues HTTP-only session cookie upon registration.
2. **User Login** (`/login`):
   - Authenticates credentials against PostgreSQL.
   - Issues cryptographically signed JWT stored in a secure `spendwise_session` HTTP-only cookie.
3. **Route Protection Middleware** (`middleware.js`):
   - Intercepts requests at the Edge.
   - Unauthenticated visitors attempting to view the dashboard are redirected to `/login`.
   - Authenticated users attempting to visit `/login` or `/register` are redirected to `/`.
4. **User State & Logout**:
   - `AuthProvider` verifies session on initial load and syncs user info to the Header greeting and Sidebar profile card.
   - Clicking **Logout** immediately clears the session cookie and redirects to `/login`.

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
