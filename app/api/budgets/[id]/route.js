import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function PUT(req, { params }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { amount } = body;

    const existing = await prisma.budget.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return NextResponse.json(
        { error: "Budget amount must be a positive number." },
        { status: 400 }
      );
    }

    const updated = await prisma.budget.update({
      where: { id },
      data: { amount: numericAmount.toFixed(2) },
      include: {
        category: {
          select: { id: true, name: true, icon: true, color: true },
        },
      },
    });

    // Timezone-safe UTC month boundaries
    const startOfMonth = new Date(Date.UTC(updated.year, updated.month - 1, 1, 0, 0, 0, 0));
    const endOfMonth = new Date(Date.UTC(updated.year, updated.month, 0, 23, 59, 59, 999));

    const categoryExpense = await prisma.transaction.aggregate({
      where: {
        userId: user.id,
        type: "EXPENSE",
        categoryId: updated.categoryId,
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
    const limit = Number(updated.amount);
    const remaining = limit - spent;
    const percentage = limit > 0 ? Number(((spent / limit) * 100).toFixed(1)) : 0;

    let status = "normal";
    if (percentage >= 100) status = "exceeded";
    else if (percentage >= 80) status = "warning";

    return NextResponse.json({
      budget: {
        id: updated.id,
        categoryId: updated.categoryId,
        categoryName: updated.category?.name || "Other",
        categoryIcon: updated.category?.icon || "Folder",
        categoryColor: updated.category?.color || "#94A3B8",
        amount: limit,
        spent,
        remaining,
        percentage,
        status,
        month: updated.month,
        year: updated.year,
      },
    });
  } catch (error) {
    console.error("Update budget error:", error);
    return NextResponse.json({ error: "Failed to update budget" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.budget.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Budget not found" }, { status: 404 });
    }

    await prisma.budget.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Budget deleted successfully" });
  } catch (error) {
    console.error("Delete budget error:", error);
    return NextResponse.json({ error: "Failed to delete budget" }, { status: 500 });
  }
}
