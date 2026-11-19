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
    const type = searchParams.get("type"); // Optional filter: INCOME or EXPENSE

    const whereClause = {
      OR: [
        { userId: null }, // Default global categories
        { userId: user.id }, // User's custom categories
      ],
    };

    if (type) {
      whereClause.type = type.toUpperCase();
    }

    const categories = await prisma.category.findMany({
      where: whereClause,
      orderBy: [{ type: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Fetch categories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, type, icon, color } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    if (!type || !["INCOME", "EXPENSE"].includes(type.toUpperCase())) {
      return NextResponse.json(
        { error: "Category type must be either 'INCOME' or 'EXPENSE'." },
        { status: 400 }
      );
    }

    // Check duplicate category for this user
    const existing = await prisma.category.findFirst({
      where: {
        name: { equals: name.trim(), mode: "insensitive" },
        type: type.toUpperCase(),
        OR: [{ userId: user.id }, { userId: null }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: `A category named '${name.trim()}' already exists for ${type}.` },
        { status: 409 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        type: type.toUpperCase(),
        icon: icon || "Tag",
        color: color || "#10B981",
        userId: user.id,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error("Create category error:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
