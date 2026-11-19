import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(req) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const goals = await prisma.savingsGoal.findMany({
      where: { userId: user.id },
      orderBy: { deadline: "asc" },
    });

    const result = goals.map((g) => {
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

    return NextResponse.json({ goals: result });
  } catch (error) {
    console.error("Fetch savings goals error:", error);
    return NextResponse.json({ error: "Failed to fetch savings goals" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, targetAmount, currentAmount = 0, deadline, description } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: "Goal title is required." }, { status: 400 });
    }

    const numericTarget = parseFloat(targetAmount);
    if (isNaN(numericTarget) || numericTarget <= 0) {
      return NextResponse.json(
        { error: "Target amount must be greater than zero." },
        { status: 400 }
      );
    }

    const numericCurrent = parseFloat(currentAmount || 0);
    if (isNaN(numericCurrent) || numericCurrent < 0) {
      return NextResponse.json(
        { error: "Current amount cannot be negative." },
        { status: 400 }
      );
    }

    if (!deadline) {
      return NextResponse.json({ error: "Deadline date is required." }, { status: 400 });
    }

    const deadlineDate = new Date(deadline);
    if (isNaN(deadlineDate.getTime())) {
      return NextResponse.json({ error: "Invalid deadline date." }, { status: 400 });
    }

    const goal = await prisma.savingsGoal.create({
      data: {
        userId: user.id,
        title: title.trim(),
        targetAmount: numericTarget.toFixed(2),
        currentAmount: numericCurrent.toFixed(2),
        deadline: deadlineDate,
        description: description ? description.trim() : null,
      },
    });

    return NextResponse.json(
      {
        goal: {
          ...goal,
          targetAmount: Number(goal.targetAmount),
          currentAmount: Number(goal.currentAmount),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create savings goal error:", error);
    return NextResponse.json({ error: "Failed to create savings goal" }, { status: 500 });
  }
}
