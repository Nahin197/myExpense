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
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const type = (searchParams.get("type") || "EXPENSE").toUpperCase();

    const where = {
      userId: user.id,
      type,
    };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    const grouped = await prisma.transaction.groupBy({
      by: ["categoryId"],
      where,
      _sum: { amount: true },
      _count: { id: true },
    });

    const categoryIds = grouped.map((g) => g.categoryId);
    const categories = await prisma.category.findMany({
      where: { id: { in: categoryIds } },
    });

    const categoryMap = {};
    categories.forEach((c) => {
      categoryMap[c.id] = c;
    });

    let grandTotal = 0;
    const items = grouped.map((g) => {
      const totalAmount = Number(g._sum.amount || 0);
      grandTotal += totalAmount;
      const cat = categoryMap[g.categoryId] || { name: "Other", color: "#94A3B8", icon: "Tag" };

      return {
        categoryId: g.categoryId,
        name: cat.name,
        color: cat.color,
        icon: cat.icon,
        totalAmount,
        transactionCount: g._count.id,
      };
    });

    const results = items
      .map((item) => ({
        ...item,
        percentage: grandTotal > 0 ? Number(((item.totalAmount / grandTotal) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount);

    return NextResponse.json({ grandTotal, categories: results });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Category report error:", error);
    return NextResponse.json({ error: "Failed to generate category report" }, { status: 500 });
  }
}
