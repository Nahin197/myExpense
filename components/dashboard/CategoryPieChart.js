"use client";

import React, { useState, useEffect } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: data.payload.color || "#10B981" }}
          />
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {data.name}
          </span>
        </div>
        <p className="text-slate-500 dark:text-slate-400">
          Amount: <span className="font-bold text-slate-800 dark:text-slate-100">{formatCurrency(data.value)}</span>
        </p>
        <p className="text-slate-400 text-[11px] mt-0.5">
          Share: <span className="font-semibold text-emerald-600">{data.payload.percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
};

export default function CategoryPieChart({ transactions = [] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Compute category totals from expense transactions
  const expenseTransactions = transactions.filter((t) => t.type === "EXPENSE");
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const categoryMap = {};
  expenseTransactions.forEach((t) => {
    const name = t.categoryName || "Other";
    const color = t.categoryColor || "#94A3B8";
    if (!categoryMap[name]) {
      categoryMap[name] = { name, value: 0, color };
    }
    categoryMap[name].value += Number(t.amount || 0);
  });

  const chartData = Object.values(categoryMap).map((cat) => ({
    ...cat,
    percentage: totalExpense > 0 ? ((cat.value / totalExpense) * 100).toFixed(1) : 0,
  }));

  // Sort descending by amount
  chartData.sort((a, b) => b.value - a.value);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>Expense Breakdown</CardTitle>
          <CardDescription>Spending distribution by category</CardDescription>
        </div>
        <span className="text-xs font-semibold px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400">
          {chartData.length} Categories
        </span>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between pt-2">
        <div className="h-[210px] w-full">
          {mounted && chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke="transparent"
                      className="transition-transform duration-200 hover:scale-105 cursor-pointer outline-none"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 text-xs">
              No expense categories available
            </div>
          )}
        </div>

        {/* Category Legend List */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 grid grid-cols-2 gap-2 text-xs">
          {chartData.slice(0, 6).map((item, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-slate-600 dark:text-slate-300 truncate">
                  {item.name}
                </span>
              </div>
              <span className="font-semibold text-slate-800 dark:text-slate-200 text-[11px] shrink-0">
                {item.percentage}%
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
