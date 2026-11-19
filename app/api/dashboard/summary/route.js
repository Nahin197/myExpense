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

    // Compute all-time totals and current month totals concurrently
    const [allTimeIncome, allTimeExpense, monthlyIncome, monthlyExpense, txCounts] =
      await Promise.all([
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
      ]);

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
