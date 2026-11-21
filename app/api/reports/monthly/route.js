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

    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year, 11, 31, 23, 59, 59, 999);

    // Single indexed query for the entire year instead of 36 sequential database roundtrips
    const transactions = await prisma.transaction.findMany({
      where: {
        userId: user.id,
        date: { gte: yearStart, lte: yearEnd },
      },
      select: {
        amount: true,
        type: true,
        date: true,
      },
    });

    // In-memory bucketing into 12 months (sub-millisecond execution)
    const monthlyData = monthNames.map((monthName, m) => {
      const mStart = new Date(year, m, 1).getTime();
      const mEnd = new Date(year, m + 1, 0, 23, 59, 59, 999).getTime();

      let income = 0;
      let expense = 0;
      let count = 0;

      for (const tx of transactions) {
        const txTime = new Date(tx.date).getTime();
        if (txTime >= mStart && txTime <= mEnd) {
          count++;
          const amt = Number(tx.amount || 0);
          if (tx.type === "INCOME") income += amt;
          else if (tx.type === "EXPENSE") expense += amt;
        }
      }

      return {
        month: m + 1,
        monthName,
        year,
        income,
        expense,
        savings: income - expense,
        transactionCount: count,
      };
    });

    return NextResponse.json({ year, monthlyData });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Monthly report error:", error);
    return NextResponse.json({ error: "Failed to generate monthly report" }, { status: 500 });
  }
}
