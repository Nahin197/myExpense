import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(req) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const now = new Date();
    const month = parseInt(searchParams.get("month") || (now.getMonth() + 1).toString(), 10);
    const year = parseInt(searchParams.get("year") || now.getFullYear().toString(), 10);

    // Timezone-safe UTC month boundaries
    const startOfMonth = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const sixMonthsAgoStart = new Date(Date.UTC(year, month - 6, 1, 0, 0, 0, 0));

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // Execute 8 indexed queries concurrently (reduced from 21 separate roundtrips)
    const [
      categoriesRaw,
      recentTxRaw,
      allTimeSums,
      monthlySums,
      categoryExpenses,
      budgetsRaw,
      savingsGoalsRaw,
      sixMonthTx,
    ] = await Promise.all([
      // 1. Categories
      prisma.category.findMany({
        where: {
          OR: [{ userId: user.id }, { userId: null }],
        },
        orderBy: { name: "asc" },
      }),

      // 2. Recent Transactions (top 7)
      prisma.transaction.findMany({
        where: { userId: user.id },
        take: 7,
        orderBy: { date: "desc" },
        include: {
          category: {
            select: { id: true, name: true, icon: true, color: true },
          },
        },
      }),

      // 3. All-time sums and total count by type (single query instead of multiple)
      prisma.transaction.groupBy({
        by: ["type"],
        where: { userId: user.id },
        _sum: { amount: true },
        _count: { _all: true },
      }),

      // 4. Monthly sums by type and count (single query)
      prisma.transaction.groupBy({
        by: ["type"],
        where: {
          userId: user.id,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
        _count: { _all: true },
      }),

      // 5. Category breakdown for pie chart
      prisma.transaction.groupBy({
        by: ["categoryId"],
        where: {
          userId: user.id,
          type: "EXPENSE",
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
      }),

      // 6. Budgets for selected month/year
      prisma.budget.findMany({
        where: {
          userId: user.id,
          month,
          year,
        },
        include: {
          category: {
            select: { id: true, name: true, icon: true, color: true },
          },
        },
      }),

      // 7. Savings Goals
      prisma.savingsGoal.findMany({
        where: { userId: user.id },
        orderBy: { deadline: "asc" },
      }),

      // 8. Single query to fetch 6-month transaction data for rolling trend (in-memory aggregation)
      prisma.transaction.findMany({
        where: {
          userId: user.id,
          date: { gte: sixMonthsAgoStart, lte: endOfMonth },
        },
        select: {
          amount: true,
          type: true,
          date: true,
        },
      }),
    ]);

    // Format Categories Map
    const categoryMap = {};
    categoriesRaw.forEach((c) => {
      categoryMap[c.id] = c;
    });

    // Format Recent Transactions
    const formattedTransactions = recentTxRaw.map((t) => ({
      ...t,
      amount: Number(t.amount),
      categoryName: t.category?.name || "Other",
      categoryColor: t.category?.color || "#94A3B8",
      categoryIcon: t.category?.icon || "Folder",
    }));

    // In-Memory Summary Computation (0ms)
    let totalIncome = 0;
    let totalExpense = 0;
    let totalCount = 0;
    for (const item of allTimeSums) {
      if (item.type === "INCOME") totalIncome = Number(item._sum.amount || 0);
      if (item.type === "EXPENSE") totalExpense = Number(item._sum.amount || 0);
      totalCount += item._count?._all || 0;
    }
    const totalBalance = totalIncome - totalExpense;

    let currentMonthIncome = 0;
    let currentMonthExpense = 0;
    let txCount = 0;
    for (const item of monthlySums) {
      if (item.type === "INCOME") currentMonthIncome = Number(item._sum.amount || 0);
      if (item.type === "EXPENSE") currentMonthExpense = Number(item._sum.amount || 0);
      txCount += item._count?._all || 0;
    }
    const monthlySavings = currentMonthIncome - currentMonthExpense;
    const savingsRate =
      currentMonthIncome > 0
        ? Number(((monthlySavings / currentMonthIncome) * 100).toFixed(1))
        : 0;

    const summary = {
      totalBalance,
      totalIncome,
      totalExpense,
      monthlyIncome: currentMonthIncome,
      monthlyExpense: currentMonthExpense,
      monthlySavings,
      savingsRate,
      transactionCount: txCount,
      totalTransactions: totalCount,
    };

    // Category Breakdown with Percentage
    let totalMonthExpense = 0;
    const categoryBreakdown = categoryExpenses.map((item) => {
      const val = Number(item._sum.amount || 0);
      totalMonthExpense += val;
      const cat = categoryMap[item.categoryId] || { name: "Other", color: "#94A3B8" };
      return {
        categoryId: item.categoryId,
        name: cat.name,
        color: cat.color || "#94A3B8",
        value: val,
      };
    });

    const categoryBreakdownWithPercent = categoryBreakdown.map((item) => ({
      ...item,
      percentage:
        totalMonthExpense > 0
          ? Number(((item.value / totalMonthExpense) * 100).toFixed(1))
          : 0,
    }));

    // Rolling 6-month Trend In-Memory Aggregation (sub-millisecond)
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(year, month - 1 - i, 1);
      const m = targetDate.getMonth();
      const y = targetDate.getFullYear();
      const mStart = new Date(y, m, 1).getTime();
      const mEnd = new Date(y, m + 1, 0, 23, 59, 59, 999).getTime();

      let incTotal = 0;
      let expTotal = 0;

      for (const tx of sixMonthTx) {
        const txTime = new Date(tx.date).getTime();
        if (txTime >= mStart && txTime <= mEnd) {
          const amt = Number(tx.amount || 0);
          if (tx.type === "INCOME") incTotal += amt;
          else if (tx.type === "EXPENSE") expTotal += amt;
        }
      }

      monthlyTrend.push({
        month: monthNames[m],
        year: y,
        income: incTotal,
        expense: expTotal,
        savings: incTotal - expTotal,
      });
    }

    const analytics = {
      period: { month, year },
      categoryBreakdown: categoryBreakdownWithPercent,
      monthlyTrend,
    };

    // Budgets with Spent and Remaining Math
    const expenseMap = {};
    categoryExpenses.forEach((item) => {
      expenseMap[item.categoryId] = Number(item._sum.amount || 0);
    });

    const formattedBudgets = budgetsRaw.map((b) => {
      const limit = Number(b.amount);
      const spent = expenseMap[b.categoryId] || 0;
      const remaining = limit - spent;
      const percentage = limit > 0 ? (spent / limit) * 100 : 0;

      let status = "normal";
      if (percentage >= 100) status = "exceeded";
      else if (percentage >= 80) status = "warning";

      return {
        id: b.id,
        categoryId: b.categoryId,
        categoryName: b.category?.name || "Category",
        categoryIcon: b.category?.icon || "Folder",
        categoryColor: b.category?.color || "#3B82F6",
        amount: limit,
        spent,
        remaining,
        percentage: Number(percentage.toFixed(1)),
        status,
        month: b.month,
        year: b.year,
        createdAt: b.createdAt,
      };
    });

    // Savings Goals
    const formattedSavingsGoals = savingsGoalsRaw.map((g) => {
      const target = Number(g.targetAmount);
      const current = Number(g.currentAmount);
      const remaining = Math.max(0, target - current);
      const progress = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
      const isCompleted = current >= target;

      return {
        id: g.id,
        title: g.title,
        targetAmount: target,
        currentAmount: current,
        remainingAmount: remaining,
        progress,
        isCompleted,
        deadline: g.deadline,
        description: g.description,
        createdAt: g.createdAt,
      };
    });

    return NextResponse.json({
      period: { month, year },
      categories: categoriesRaw,
      transactions: formattedTransactions,
      summary,
      analytics,
      budgets: formattedBudgets,
      savingsGoals: formattedSavingsGoals,
    });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Dashboard overview error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard overview data" },
      { status: 500 }
    );
  }
}
