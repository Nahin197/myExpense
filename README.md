# SpendWise – Personal Expense & Finance Tracker

SpendWise is a modern personal finance web application built to help users monitor daily income and expenses, manage budgets, track savings goals, and visualize spending habits with precision.

## Technology Stack

- **Framework**: Next.js 16 (App Router, JavaScript)
- **UI & Styling**: React 19, Tailwind CSS v4, Lucide React icons
- **Data Visualization**: Recharts
- **Database & ORM**: PostgreSQL (Neon) with Prisma ORM 6.19
- **Authentication**: Secure Session Management / bcryptjs / jose JWT
- **Deployment Target**: Vercel & Neon Cloud

---

## Project Architecture

```
expense/
├── app/
│   ├── globals.css                # Global styles, Tailwind v4 imports, theme variables
│   ├── layout.js                  # Root layout with ThemeProvider and font variables
│   ├── page.js                    # Interactive Dashboard Prototype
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
│   │   ├── Sidebar.js             # Responsive collapsible navigation sidebar
│   │   └── Header.js              # Top navigation bar with theme toggler and actions
│   └── dashboard/
│       ├── SummaryCards.js        # Net Balance, Income, Expenses, Monthly Savings cards
│       ├── IncomeExpenseChart.js  # Recharts dual bar chart for monthly comparisons
│       ├── CategoryPieChart.js    # Recharts donut chart for category distribution
│       ├── RecentTransactions.js  # Transaction table with search, filter, and delete
│       ├── BudgetProgress.js      # Category budget health bars with warning levels
│       ├── SavingsGoalList.js     # Savings targets with progress percentages
│       └── AddTransactionModal.js # Interactive form to record new transactions
├── context/
│   └── ThemeContext.js            # Light/Dark mode state and persistence
├── lib/
│   ├── auth.js                    # JWT session creation, validation, password hashing
│   ├── prisma.js                  # Singleton Prisma Client for PostgreSQL
│   ├── utils.js                   # Class merging (cn), currency and date formatting
│   └── mock-data.js               # Seed categories and initial records
├── prisma/
│   ├── schema.prisma              # PostgreSQL schema with User, Category, Transaction, Budget, SavingsGoal
│   └── seed.js                    # Database seed script for default categories
├── .env.example                   # Environment variable template
└── package.json
```

---

## Database Configuration (Neon PostgreSQL)

### 1. Set Up Database URL
Create a `.env` file in the project root based on `.env.example`:
```env
DATABASE_URL="postgresql://[user]:[password]@[neon_hostname]/[dbname]?sslmode=require"
JWT_SECRET="spendwise_secure_jwt_secret_key_change_in_production_32_bytes_min"
```

### 2. Push Schema to Neon Database
```bash
npm run db:push
```

### 3. Seed Default Categories
```bash
npm run db:seed
```

---

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user account with hashed password |
| `POST` | `/api/auth/login` | Authenticate user & issue HTTP-only session cookie |
| `POST` | `/api/auth/logout` | Invalidate and clear session cookie |
| `GET` | `/api/auth/session` | Retrieve current authenticated user profile |
| `GET` | `/api/transactions` | Paginated, searchable, and filtered transactions |
| `POST` | `/api/transactions` | Create new transaction with decimal validation |
| `GET` | `/api/transactions/[id]` | Get single transaction by ID |
| `PUT` | `/api/transactions/[id]` | Update transaction details |
| `DELETE`| `/api/transactions/[id]` | Delete transaction |
| `GET` | `/api/categories` | Default global + user custom categories |
| `POST` | `/api/categories` | Create custom category |
| `PUT` | `/api/categories/[id]` | Update custom category |
| `DELETE`| `/api/categories/[id]` | Delete custom category (checks for active transactions) |
| `GET` | `/api/budgets` | Monthly budgets with real category expense calculations |
| `POST` | `/api/budgets` | Set or update monthly budget limit |
| `PUT` | `/api/budgets/[id]` | Update budget limit |
| `DELETE`| `/api/budgets/[id]` | Delete budget limit |
| `GET` | `/api/savings-goals` | Savings goals with progress percentage |
| `POST` | `/api/savings-goals` | Create savings goal |
| `PUT` | `/api/savings-goals/[id]`| Update savings goal |
| `DELETE`| `/api/savings-goals/[id]`| Delete savings goal |
| `GET` | `/api/dashboard/summary`| Real database net balance, income, expense, and savings |
| `GET` | `/api/dashboard/analytics`| Rolling 6-month monthly trends & category percentages |
| `GET` | `/api/reports/monthly` | 12-month annual financial breakdown |
| `GET` | `/api/reports/category`| Category-wise aggregated expenses |
| `GET` | `/api/reports/export` | Download transactions as CSV with date filtering |

---

## Getting Started Locally

```bash
# 1. Install Dependencies
npm install

# 2. Start Development Server
npm run dev

# 3. Build for Production
npm run build
npm start
```
