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
    const type = searchParams.get("type");

    const where = {
      userId: user.id,
    };

    if (type && ["INCOME", "EXPENSE"].includes(type.toUpperCase())) {
      where.type = type.toUpperCase();
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        category: {
          select: { name: true },
        },
      },
      orderBy: { date: "desc" },
    });

    // Generate CSV string
    const headers = ["ID", "Date", "Title", "Type", "Category", "Amount", "Payment Method", "Note"];
    const rows = transactions.map((t) => [
      `"${t.id}"`,
      `"${new Date(t.date).toISOString().split("T")[0]}"`,
      `"${(t.title || "").replace(/"/g, '""')}"`,
      `"${t.type}"`,
      `"${(t.category?.name || "").replace(/"/g, '""')}"`,
      Number(t.amount).toFixed(2),
      `"${t.paymentMethod}"`,
      `"${(t.note || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="spendwise-export-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Export CSV error:", error);
    return NextResponse.json({ error: "Failed to export transactions" }, { status: 500 });
  }
}
