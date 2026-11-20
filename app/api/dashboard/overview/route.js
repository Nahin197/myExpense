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

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthOffsets = [5, 4, 3, 2, 1, 0];

    // Concurrently fetch all 6 core dashboard domains in one database roundtrip window
    const [
      categoriesRaw,
      recentTxRaw,
      allTimeIncome,
      allTimeExpense,
      monthlyIncome,
      monthlyExpense,
      txCounts,
      categoryExpenses,
      budgetsRaw,
      savingsGoalsRaw,
      monthlyTrendRaw,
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

      // 3. Summary Aggregates
      prisma.transaction.aggregate({
        where: { userId: user.id, type: "INCOME" },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId: user.id, type: "EXPENSE" },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          userId: user.id,
          type: "INCOME",
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          userId: user.id,
          type: "EXPENSE",
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.count({
        where: {
          userId: user.id,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
      }),

      // 4. Category breakdown for pie chart
      prisma.transaction.groupBy({
        by: ["categoryId"],
        where: {
          userId: user.id,
          type: "EXPENSE",
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
      }),

      // 5. Budgets for selected month/year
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

      // 6. Savings Goals
      prisma.savingsGoal.findMany({
        where: { userId: user.id },
        orderBy: { deadline: "asc" },
      }),

      // 7. Rolling 6-month Trendline (parallel)
      Promise.all(
        monthOffsets.map(async (i) => {
          const targetDate = new Date(year, month - 1 - i, 1);
          const m = targetDate.getMonth();
          const y = targetDate.getFullYear();
          const mStart = new Date(y, m, 1);
          const mEnd = new Date(y, m + 1, 0, 23, 59, 59, 999);

          const [inc, exp] = await Promise.all([
            prisma.transaction.aggregate({
              where: {
                userId: user.id,
                type: "INCOME",
                date: { gte: mStart, lte: mEnd },
              },
              _sum: { amount: true },
            }),
            prisma.transaction.aggregate({
              where: {
                userId: user.id,
                type: "EXPENSE",
                date: { gte: mStart, lte: mEnd },
              },
              _sum: { amount: true },
            }),
          ]);

          const incomeVal = Number(inc._sum.amount || 0);
          const expenseVal = Number(exp._sum.amount || 0);

          return {
            month: monthNames[m],
            year: y,
            income: incomeVal,
            expense: expenseVal,
            savings: incomeVal - expenseVal,
          };
        })
      ),
    ]);

    // Format Categories
    const categoryMap = {};
    categoriesRaw.forEach((c) => {
      categoryMap[c.id] = c;
    });

    // Format Transactions
    const formattedTransactions = recentTxRaw.map((t) => ({
      ...t,
      amount: Number(t.amount),
      categoryName: t.category?.name || "Other",
      categoryColor: t.category?.color || "#94A3B8",
      categoryIcon: t.category?.icon || "Folder",
    }));

    // Format Summary
    const totalIncome = Number(allTimeIncome._sum.amount || 0);
    const totalExpense = Number(allTimeExpense._sum.amount || 0);
    const totalBalance = totalIncome - totalExpense;
    const currentMonthIncome = Number(monthlyIncome._sum.amount || 0);
    const currentMonthExpense = Number(monthlyExpense._sum.amount || 0);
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
      transactionCount: txCounts,
    };

    // Format Category Breakdown for Pie Chart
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

    const analytics = {
      period: { month, year },
      categoryBreakdown: categoryBreakdownWithPercent,
      monthlyTrend: monthlyTrendRaw,
    };

    // Format Budgets with spending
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

    // Format Savings Goals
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
