export const DEFAULT_CATEGORIES = [
  // Income
  { id: "cat-inc-1", name: "Salary", type: "INCOME", icon: "Briefcase", color: "#10B981" },
  { id: "cat-inc-2", name: "Freelancing", type: "INCOME", icon: "Laptop", color: "#06B6D4" },
  { id: "cat-inc-3", name: "Business", type: "INCOME", icon: "TrendingUp", color: "#3B82F6" },
  { id: "cat-inc-4", name: "Investment", type: "INCOME", icon: "PieChart", color: "#8B5CF6" },
  { id: "cat-inc-5", name: "Gift", type: "INCOME", icon: "Gift", color: "#EC4899" },
  { id: "cat-inc-6", name: "Other Income", type: "INCOME", icon: "PlusCircle", color: "#64748B" },
  
  // Expenses
  { id: "cat-exp-1", name: "Food", type: "EXPENSE", icon: "Utensils", color: "#F59E0B" },
  { id: "cat-exp-2", name: "Transportation", type: "EXPENSE", icon: "Car", color: "#3B82F6" },
  { id: "cat-exp-3", name: "Shopping", type: "EXPENSE", icon: "ShoppingBag", color: "#EC4899" },
  { id: "cat-exp-4", name: "Education", type: "EXPENSE", icon: "GraduationCap", color: "#8B5CF6" },
  { id: "cat-exp-5", name: "Healthcare", type: "EXPENSE", icon: "HeartPulse", color: "#EF4444" },
  { id: "cat-exp-6", name: "Rent", type: "EXPENSE", icon: "Home", color: "#6366F1" },
  { id: "cat-exp-7", name: "Utilities", type: "EXPENSE", icon: "Zap", color: "#F97316" },
  { id: "cat-exp-8", name: "Entertainment", type: "EXPENSE", icon: "Film", color: "#14B8A6" },
  { id: "cat-exp-9", name: "Internet", type: "EXPENSE", icon: "Wifi", color: "#0EA5E9" },
  { id: "cat-exp-10", name: "Other Expenses", type: "EXPENSE", icon: "MoreHorizontal", color: "#94A3B8" },
];

export const PAYMENT_METHODS = [
  "Cash",
  "Bank",
  "Card",
  "bKash",
  "Nagad"
];

export const INITIAL_TRANSACTIONS = [
  {
    id: "tx-1",
    title: "Tech Corp Monthly Salary",
    amount: 4500.00,
    type: "INCOME",
    categoryId: "cat-inc-1",
    categoryName: "Salary",
    categoryColor: "#10B981",
    date: "2026-11-01",
    paymentMethod: "Bank",
    note: "Primary job monthly payout"
  },
  {
    id: "tx-2",
    title: "Apartment Rent",
    amount: 1200.00,
    type: "EXPENSE",
    categoryId: "cat-exp-6",
    categoryName: "Rent",
    categoryColor: "#6366F1",
    date: "2026-11-02",
    paymentMethod: "Bank",
    note: "November residential rent"
  },
  {
    id: "tx-3",
    title: "Grocery & Weekly Food",
    amount: 245.50,
    type: "EXPENSE",
    categoryId: "cat-exp-1",
    categoryName: "Food",
    categoryColor: "#F59E0B",
    date: "2026-11-05",
    paymentMethod: "Card",
    note: "Supermarket haul"
  },
  {
    id: "tx-4",
    title: "Freelance UI Design Work",
    amount: 850.00,
    type: "INCOME",
    categoryId: "cat-inc-2",
    categoryName: "Freelancing",
    categoryColor: "#06B6D4",
    date: "2026-11-08",
    paymentMethod: "bKash",
    note: "Mobile app redesign milestone 1"
  },
  {
    id: "tx-5",
    title: "High-Speed Fiber Internet",
    amount: 60.00,
    type: "EXPENSE",
    categoryId: "cat-exp-9",
    categoryName: "Internet",
    categoryColor: "#0EA5E9",
    date: "2026-11-10",
    paymentMethod: "Nagad",
    note: "Monthly subscription"
  },
  {
    id: "tx-6",
    title: "Metro Card & Fuel",
    amount: 110.00,
    type: "EXPENSE",
    categoryId: "cat-exp-2",
    categoryName: "Transportation",
    categoryColor: "#3B82F6",
    date: "2026-11-12",
    paymentMethod: "Card",
    note: "Commute recharge"
  },
  {
    id: "tx-7",
    title: "Weekend Dinner & Cinema",
    amount: 95.00,
    type: "EXPENSE",
    categoryId: "cat-exp-8",
    categoryName: "Entertainment",
    categoryColor: "#14B8A6",
    date: "2026-11-15",
    paymentMethod: "Cash",
    note: "Outing with friends"
  },
  {
    id: "tx-8",
    title: "Winter Jacket & Boots",
    amount: 185.00,
    type: "EXPENSE",
    categoryId: "cat-exp-3",
    categoryName: "Shopping",
    categoryColor: "#EC4899",
    date: "2026-11-17",
    paymentMethod: "Card",
    note: "Seasonal clothes"
  },
  {
    id: "tx-9",
    title: "Stock Dividend",
    amount: 135.00,
    type: "INCOME",
    categoryId: "cat-inc-4",
    categoryName: "Investment",
    categoryColor: "#8B5CF6",
    date: "2026-11-18",
    paymentMethod: "Bank",
    note: "Q3 tech ETF dividend"
  },
  {
    id: "tx-10",
    title: "Electricity & Water Bill",
    amount: 140.00,
    type: "EXPENSE",
    categoryId: "cat-exp-7",
    categoryName: "Utilities",
    categoryColor: "#F97316",
    date: "2026-11-19",
    paymentMethod: "bKash",
    note: "Utility bills payment"
  }
];

export const INITIAL_BUDGETS = [
  {
    id: "b-1",
    name: "Food & Dining",
    categoryId: "cat-exp-1",
    categoryName: "Food",
    amount: 500.00,
    spent: 245.50,
    month: 11,
    year: 2026
  },
  {
    id: "b-2",
    name: "Monthly Rent",
    categoryId: "cat-exp-6",
    categoryName: "Rent",
    amount: 1200.00,
    spent: 1200.00,
    month: 11,
    year: 2026
  },
  {
    id: "b-3",
    name: "Transit & Fuel",
    categoryId: "cat-exp-2",
    categoryName: "Transportation",
    amount: 200.00,
    spent: 110.00,
    month: 11,
    year: 2026
  },
  {
    id: "b-4",
    name: "Entertainment & Leisure",
    categoryId: "cat-exp-8",
    categoryName: "Entertainment",
    amount: 100.00,
    spent: 95.00, // 95% -> warning status!
    month: 11,
    year: 2026
  },
  {
    id: "b-5",
    name: "Shopping & Apparel",
    categoryId: "cat-exp-3",
    categoryName: "Shopping",
    amount: 150.00,
    spent: 185.00, // 123% -> exceeded status!
    month: 11,
    year: 2026
  }
];

export const INITIAL_SAVINGS_GOALS = [
  {
    id: "g-1",
    title: "Emergency Fund",
    targetAmount: 10000.00,
    currentAmount: 6800.00,
    deadline: "2027-06-30",
    description: "6 months of living expenses reserve",
    color: "#10B981"
  },
  {
    id: "g-2",
    title: "New M4 MacBook Pro",
    targetAmount: 2500.00,
    currentAmount: 1750.00,
    deadline: "2027-02-15",
    description: "Workstation hardware upgrade for development",
    color: "#3B82F6"
  },
  {
    id: "g-3",
    title: "Tokyo Vacation",
    targetAmount: 3500.00,
    currentAmount: 1400.00,
    deadline: "2027-10-01",
    description: "Autumn 2-week trip flights and hotel savings",
    color: "#EC4899"
  },
  {
    id: "g-4",
    title: "Smartphone Upgrade",
    targetAmount: 900.00,
    currentAmount: 900.00, // Completed!
    deadline: "2026-12-25",
    description: "Year-end smartphone replacement",
    color: "#8B5CF6"
  }
];

export const MONTHLY_ANALYTICS_DATA = [
  { month: "Jun", income: 4200, expense: 2300, savings: 1900 },
  { month: "Jul", income: 4600, expense: 2800, savings: 1800 },
  { month: "Aug", income: 4300, expense: 2100, savings: 2200 },
  { month: "Sep", income: 5100, expense: 2950, savings: 2150 },
  { month: "Oct", income: 4900, expense: 2600, savings: 2300 },
  { month: "Nov", income: 5485, expense: 2035.50, savings: 3449.50 },
];
