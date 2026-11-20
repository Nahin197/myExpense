"use client";

import React from "react";
import { Target, CheckCircle2, Clock, Plus } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function SavingsGoalList({ goals = [] }) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div>
          <CardTitle>Savings Goals</CardTitle>
          <CardDescription>Track progress towards your dreams</CardDescription>
        </div>
        <Badge variant="purple" size="sm">
          {goals.length} Goals
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4 flex-1">
        {goals.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No savings goals set yet. Go to Savings Goals tab to create a target.
          </div>
        ) : (
          goals.map((goal) => {
          const target = Number(goal.targetAmount || 0);
          const current = Number(goal.currentAmount || 0);
          const remaining = Math.max(0, target - current);
          const percentage = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
          const isCompleted = current >= target;

          return (
            <div
              key={goal.id}
              className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/40 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: goal.color || "#8B5CF6" }}
                  />
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {goal.title}
                  </span>
                </div>
                {isCompleted ? (
                  <Badge variant="success" size="sm">
                    <CheckCircle2 className="w-3 h-3 mr-0.5" />
                    Completed
                  </Badge>
                ) : (
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {percentage}%
                  </span>
                )}
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-emerald-500 to-teal-400"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              {/* Details & Deadline */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Saved: <strong className="text-slate-800 dark:text-slate-200">{formatCurrency(current)}</strong> / {formatCurrency(target)}
                </span>
                <span className="flex items-center gap-1 text-[10px]">
                  <Clock className="w-3 h-3 text-slate-400" />
                  Due {formatDate(goal.deadline)}
                </span>
              </div>
            </div>
          );
        }))}
      </CardContent>
    </Card>
  );
}
