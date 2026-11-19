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
    const { title, targetAmount, currentAmount, deadline, description } = body;

    const existing = await prisma.savingsGoal.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Savings goal not found" }, { status: 404 });
    }

    const updateData = {};
    if (title && title.trim()) updateData.title = title.trim();
    if (targetAmount !== undefined) {
      const num = parseFloat(targetAmount);
      if (isNaN(num) || num <= 0) {
        return NextResponse.json(
          { error: "Target amount must be greater than zero." },
          { status: 400 }
        );
      }
      updateData.targetAmount = num.toFixed(2);
    }
    if (currentAmount !== undefined) {
      const num = parseFloat(currentAmount);
      if (isNaN(num) || num < 0) {
        return NextResponse.json(
          { error: "Current amount cannot be negative." },
          { status: 400 }
        );
      }
      updateData.currentAmount = num.toFixed(2);
    }
    if (deadline) {
      const d = new Date(deadline);
      if (!isNaN(d.getTime())) updateData.deadline = d;
    }
    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }

    const updated = await prisma.savingsGoal.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      goal: {
        ...updated,
        targetAmount: Number(updated.targetAmount),
        currentAmount: Number(updated.currentAmount),
      },
    });
  } catch (error) {
    console.error("Update savings goal error:", error);
    return NextResponse.json({ error: "Failed to update savings goal" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.savingsGoal.findFirst({
      where: { id, userId: user.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Savings goal not found" }, { status: 404 });
    }

    await prisma.savingsGoal.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Savings goal deleted successfully" });
  } catch (error) {
    console.error("Delete savings goal error:", error);
    return NextResponse.json({ error: "Failed to delete savings goal" }, { status: 500 });
  }
}
