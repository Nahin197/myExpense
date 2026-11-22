"use client";

import React from "react";
import { AlertCircle, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";

export default function BudgetProgress({ budgets = [] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>Budget Health</CardTitle>
          <CardDescription>Monthly spending limits vs. actuals</CardDescription>
        </div>
        <Badge variant="outline" size="sm">
          {budgets.length} Budgets
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4 flex-1">
        {budgets.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No budgets defined for this month. Go to the Budgets tab to set spending limits.
          </div>
        ) : (
          budgets.map((budget) => {
          const limit = Number(budget.amount || 0);
          const spent = Number(budget.spent || 0);
          const remaining = limit - spent;
          const percentage = limit > 0 ? (spent / limit) * 100 : 0;
          const clampedPercent = Math.min(percentage, 100);

          let status = "normal";
          let badgeVariant = "success";
          let barColor = "bg-emerald-500";
          let StatusIcon = CheckCircle2;
          let statusText = "On Track";

          if (percentage >= 100) {
            status = "exceeded";
            badgeVariant = "danger";
            barColor = "bg-rose-500";
            StatusIcon = AlertCircle;
            statusText = "Exceeded";
          } else if (percentage >= 80) {
            status = "warning";
            badgeVariant = "warning";
            barColor = "bg-amber-500";
            StatusIcon = AlertTriangle;
            statusText = "Near Limit";
          }

          return (
            <div
              key={budget.id}
              className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/40 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  {budget.categoryColor && (
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: budget.categoryColor }}
                    />
                  )}
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {budget.categoryName || "Category"}
                  </span>
                </div>
                <Badge variant={badgeVariant} size="sm">
                  <StatusIcon className="w-3 h-3 mr-0.5" />
                  {statusText}
                </Badge>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${clampedPercent}%` }}
                />
              </div>

              {/* Numbers */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Spent: <strong className="text-slate-700 dark:text-slate-200">{formatCurrency(spent)}</strong> of {formatCurrency(limit)}
                </span>
                <span className={status === "exceeded" ? "text-rose-500 font-semibold" : ""}>
                  {status === "exceeded"
                    ? `Over by ${formatCurrency(Math.abs(remaining))}`
                    : `${formatCurrency(remaining)} left`}
                </span>
              </div>
            </div>
          );
        }))}
      </CardContent>
    </Card>
  );
}
