# SpendWise – Personal Expense & Finance Tracker

SpendWise is a modern personal finance web application built to help users monitor daily income and expenses, manage budgets, track savings goals, and visualize spending habits with precision.

## Technology Stack

- **Framework**: Next.js 16 (App Router, JavaScript)
- **UI & Styling**: React 19, Tailwind CSS v4, Lucide React icons
- **Data Visualization**: Recharts
- **Database & ORM**: PostgreSQL (Neon) with Prisma ORM *(configured in Phase 2)*
- **Authentication**: Secure Session Management / bcrypt *(configured in Phase 3)*
- **Deployment Target**: Vercel & Neon Cloud

---

## Project Architecture

```
expense/
├── app/
│   ├── globals.css                # Global styles, Tailwind v4 imports, theme variables
│   ├── layout.js                  # Root layout with ThemeProvider and font variables
│   ├── page.js                    # Interactive Dashboard (Phase 1 Prototype)
│   └── api/                       # REST API route handlers (Phase 2+)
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
│   ├── utils.js                   # Class merging (cn), currency and date formatting
│   └── mock-data.js               # Realistic seed categories, transactions, budgets
├── prisma/                        # Database schema and migrations (Phase 2)
└── package.json
```

---

## Getting Started Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for Production
```bash
npm run build
npm start
```

---

## Phase 1 Features Implemented

1. **Modern SaaS Responsive Layout**:
   - Collapsible desktop and mobile sidebar navigation.
   - Light and dark theme toggle with persistence in `localStorage`.
2. **Dashboard Overview**:
   - Summary cards displaying **Total Balance**, **Total Income**, **Total Expenses**, and **Monthly Savings**.
   - Formula-based calculations (`Balance = Total Income - Total Expenses`, `Savings = Monthly Income - Monthly Expenses`).
3. **Data Visualization**:
   - **Income vs. Expense** comparison bar chart using Recharts.
   - **Expense Breakdown** donut/pie chart with percentage distributions and category color indicators.
4. **Recent Transactions Management**:
   - Data table displaying titles, categories, payment methods (Cash, Bank, Card, bKash, Nagad), dates, and signed amounts.
   - Real-time client-side search and type filters.
5. **Budget Progress Tracking**:
   - Spending vs. limit progress bars.
   - Three warning levels:
     - Normal (<80% limit)
     - Warning (80% - 99% limit)
     - Exceeded (≥100% limit)
6. **Savings Goals**:
   - Goal progress percentage (`(Current / Target) * 100`), target deadlines, and completion badges.
7. **Interactive Add Transaction Flow**:
   - Modal form with real-time validation.
   - Submitting an income or expense instantly updates the summary cards, category distributions, budget limits, and transaction history in memory.
