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

    // Fetch user's budgets, actual expenses by category, and total monthly expense concurrently
    const [budgets, categoryExpenses, totalExpenseAgg] = await Promise.all([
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
      prisma.transaction.groupBy({
        by: ["categoryId"],
        where: {
          userId: user.id,
          type: "EXPENSE",
          date: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.transaction.aggregate({
        where: {
          userId: user.id,
          type: "EXPENSE",
          date: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    const expenseMap = {};
    categoryExpenses.forEach((item) => {
      expenseMap[item.categoryId] = Number(item._sum.amount || 0);
    });

    const totalMonthlyExpense = Number(totalExpenseAgg._sum.amount || 0);

    const result = budgets.map((b) => {
      const limit = Number(b.amount);
      const spent = expenseMap[b.categoryId] || 0;
      const remaining = limit - spent;
      const percentage = limit > 0 ? Number(((spent / limit) * 100).toFixed(1)) : 0;

      let status = "normal";
      if (percentage >= 100) status = "exceeded";
      else if (percentage >= 80) status = "warning";

      return {
        id: b.id,
        categoryId: b.categoryId,
        categoryName: b.category?.name || "Other",
        categoryIcon: b.category?.icon || "Folder",
        categoryColor: b.category?.color || "#94A3B8",
        amount: limit,
        spent,
        remaining,
        percentage,
        status,
        month: b.month,
        year: b.year,
      };
    });

    return NextResponse.json({
      budgets: result,
      totalMonthlyExpense,
      month,
      year,
    });
  } catch (error) {
    console.error("Fetch budgets error:", error);
    return NextResponse.json({ error: "Failed to fetch budgets" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { categoryId, amount, month, year } = body;

    if (!categoryId) {
      return NextResponse.json({ error: "Category is required." }, { status: 400 });
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return NextResponse.json(
        { error: "Budget amount must be a positive number." },
        { status: 400 }
      );
    }

    const now = new Date();
    const targetMonth = parseInt(month || (now.getMonth() + 1).toString(), 10);
    const targetYear = parseInt(year || now.getFullYear().toString(), 10);

    if (targetMonth < 1 || targetMonth > 12) {
      return NextResponse.json({ error: "Month must be between 1 and 12." }, { status: 400 });
    }

    // Upsert budget directly for category + month + year
    const budget = await prisma.budget.upsert({
      where: {
        userId_categoryId_month_year: {
          userId: user.id,
          categoryId,
          month: targetMonth,
          year: targetYear,
        },
      },
      update: {
        amount: numericAmount.toFixed(2),
      },
      create: {
        userId: user.id,
        categoryId,
        amount: numericAmount.toFixed(2),
        month: targetMonth,
        year: targetYear,
      },
      include: {
        category: {
          select: { id: true, name: true, icon: true, color: true },
        },
      },
    });

    // Query real category expenses for this month to return accurate calculations
    const startOfMonth = new Date(Date.UTC(targetYear, targetMonth - 1, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(targetYear, targetMonth, 0, 23, 59, 59, 999));

    const categoryExpense = await prisma.transaction.aggregate({
      where: {
        userId: user.id,
        type: "EXPENSE",
        categoryId,
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
      _sum: {
        amount: true,
      },
    });

    const spent = Number(categoryExpense._sum.amount || 0);
    const limit = Number(budget.amount);
    const remaining = limit - spent;
    const percentage = limit > 0 ? Number(((spent / limit) * 100).toFixed(1)) : 0;

    let status = "normal";
    if (percentage >= 100) status = "exceeded";
    else if (percentage >= 80) status = "warning";

    return NextResponse.json(
      {
        budget: {
          id: budget.id,
          categoryId: budget.categoryId,
          categoryName: budget.category?.name || "Other",
          categoryIcon: budget.category?.icon || "Folder",
          categoryColor: budget.category?.color || "#94A3B8",
          amount: limit,
          spent,
          remaining,
          percentage,
          status,
          month: budget.month,
          year: budget.year,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create budget error:", error);
    return NextResponse.json({ error: "Failed to create budget" }, { status: 500 });
  }
}
