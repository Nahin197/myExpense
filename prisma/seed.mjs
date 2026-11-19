import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  // Income
  { name: "Salary", type: "INCOME", icon: "Briefcase", color: "#10B981" },
  { name: "Freelancing", type: "INCOME", icon: "Laptop", color: "#06B6D4" },
  { name: "Business", type: "INCOME", icon: "TrendingUp", color: "#3B82F6" },
  { name: "Investment", type: "INCOME", icon: "PieChart", color: "#8B5CF6" },
  { name: "Gift", type: "INCOME", icon: "Gift", color: "#EC4899" },
  { name: "Other Income", type: "INCOME", icon: "PlusCircle", color: "#64748B" },

  // Expenses
  { name: "Food", type: "EXPENSE", icon: "Utensils", color: "#F59E0B" },
  { name: "Transportation", type: "EXPENSE", icon: "Car", color: "#3B82F6" },
  { name: "Shopping", type: "EXPENSE", icon: "ShoppingBag", color: "#EC4899" },
  { name: "Education", type: "EXPENSE", icon: "GraduationCap", color: "#8B5CF6" },
  { name: "Healthcare", type: "EXPENSE", icon: "HeartPulse", color: "#EF4444" },
  { name: "Rent", type: "EXPENSE", icon: "Home", color: "#6366F1" },
  { name: "Utilities", type: "EXPENSE", icon: "Zap", color: "#F97316" },
  { name: "Entertainment", type: "EXPENSE", icon: "Film", color: "#14B8A6" },
  { name: "Internet", type: "EXPENSE", icon: "Wifi", color: "#0EA5E9" },
  { name: "Other Expenses", type: "EXPENSE", icon: "MoreHorizontal", color: "#94A3B8" },
];

async function main() {
  console.log("Seeding default categories...");

  for (const cat of DEFAULT_CATEGORIES) {
    const existing = await prisma.category.findFirst({
      where: {
        name: cat.name,
        type: cat.type,
        userId: null,
      },
    });

    if (!existing) {
      await prisma.category.create({
        data: {
          name: cat.name,
          type: cat.type,
          icon: cat.icon,
          color: cat.color,
          userId: null,
        },
      });
      console.log(`Created default category: ${cat.name} (${cat.type})`);
    }
  }

  console.log("Default categories seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
