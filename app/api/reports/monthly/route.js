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
    const year = parseInt(searchParams.get("year") || new Date().getFullYear().toString(), 10);

    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const monthlyData = [];

    for (let m = 0; m < 12; m++) {
      const start = new Date(year, m, 1);
      const end = new Date(year, m + 1, 0, 23, 59, 59, 999);

      const [inc, exp, count] = await Promise.all([
        prisma.transaction.aggregate({
          where: { userId: user.id, type: "INCOME", date: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
        prisma.transaction.aggregate({
          where: { userId: user.id, type: "EXPENSE", date: { gte: start, lte: end } },
          _sum: { amount: true },
        }),
        prisma.transaction.count({
          where: { userId: user.id, date: { gte: start, lte: end } },
        }),
      ]);

      const income = Number(inc._sum.amount || 0);
      const expense = Number(exp._sum.amount || 0);

      monthlyData.push({
        month: m + 1,
        monthName: monthNames[m],
        year,
        income,
        expense,
        savings: income - expense,
        transactionCount: count,
      });
    }

    return NextResponse.json({ year, monthlyData });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Monthly report error:", error);
    return NextResponse.json({ error: "Failed to generate monthly report" }, { status: 500 });
  }
}
