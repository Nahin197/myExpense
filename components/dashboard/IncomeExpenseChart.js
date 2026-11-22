"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import { useCurrency } from "@/context/CurrencyContext";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
        <p className="font-semibold text-slate-800 dark:text-slate-200">{label}</p>
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Income: {formatCurrency(payload[0]?.value)}</span>
        </div>
        <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
          <span className="w-2 h-2 rounded-full bg-rose-500" />
          <span>Expense: {formatCurrency(payload[1]?.value)}</span>
        </div>
        {payload[2] && (
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span>Net Savings: {formatCurrency(payload[2]?.value)}</span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

export default function IncomeExpenseChart({ data = [] }) {
  const [mounted, setMounted] = useState(false);
  const { currencySymbol } = useCurrency();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>Income vs. Expenses</CardTitle>
          <CardDescription>Monthly comparison over the last 6 months</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-1 min-h-[320px] pt-4">
        {mounted ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={data}
              margin={{ top: 10, right: 15, left: 15, bottom: 0 }}
              barGap={6}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800/80" />
              <XAxis
                dataKey="month"
                className="text-[11px] text-slate-400"
                tick={{ fill: "#94a3b8" }}
                axisLine={{ stroke: "#cbd5e1" }}
              />
              <YAxis
                width={65}
                className="text-[11px] text-slate-400"
                tick={{ fill: "#94a3b8" }}
                tickFormatter={(val) => {
                  if (val >= 1000000) return `${currencySymbol}${(val / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
                  if (val >= 100000) return `${currencySymbol}${(val / 1000).toFixed(0)}k`;
                  return `${currencySymbol}${val}`;
                }}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ paddingTop: "12px", fontSize: "12px" }}
                formatter={(val) => <span className="text-slate-600 dark:text-slate-400 capitalize">{val}</span>}
              />
              <Bar dataKey="income" name="Income" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Bar dataKey="expense" name="Expense" fill="#F43F5E" radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-slate-400 text-xs">
            Loading analytics chart...
          </div>
        )}
      </CardContent>
    </Card>
  );
}
