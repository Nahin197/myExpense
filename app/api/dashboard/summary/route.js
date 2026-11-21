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

    // Compute all-time totals and current month totals concurrently in 2 grouped queries
    const [allTimeSums, monthlySums] = await Promise.all([
      prisma.transaction.groupBy({
        by: ["type"],
        where: { userId: user.id },
        _sum: { amount: true },
        _count: { _all: true },
      }),
      prisma.transaction.groupBy({
        by: ["type"],
        where: {
          userId: user.id,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { amount: true },
        _count: { _all: true },
      }),
    ]);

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
    let txCounts = 0;
    for (const item of monthlySums) {
      if (item.type === "INCOME") currentMonthIncome = Number(item._sum.amount || 0);
      if (item.type === "EXPENSE") currentMonthExpense = Number(item._sum.amount || 0);
      txCounts += item._count?._all || 0;
    }
    const monthlySavings = currentMonthIncome - currentMonthExpense;
    const savingsRate =
      currentMonthIncome > 0
        ? Number(((monthlySavings / currentMonthIncome) * 100).toFixed(1))
        : 0;

    return NextResponse.json({
      period: { month, year },
      summary: {
        totalBalance,
        totalIncome,
        totalExpense,
        monthlyIncome: currentMonthIncome,
        monthlyExpense: currentMonthExpense,
        monthlySavings,
        savingsRate,
        transactionCount: txCounts,
        totalTransactions: totalCount,
      },
    });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Dashboard summary error:", error);
    return NextResponse.json(
      { error: "Failed to calculate dashboard summary" },
      { status: 500 }
    );
  }
}
