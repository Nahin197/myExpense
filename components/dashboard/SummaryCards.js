"use client";

import React from "react";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

export default function SummaryCards({ transactions = [], summary = null }) {
  // Use real backend aggregates if provided, otherwise compute from local transactions
  let totalBalance, totalIncome, totalExpense, monthlySavings, savingsRate, incomeCount, expenseCount;

  if (summary) {
    totalBalance = summary.totalBalance ?? 0;
    totalIncome = summary.totalIncome ?? 0;
    totalExpense = summary.totalExpense ?? 0;
    monthlySavings = summary.monthlySavings ?? 0;
    savingsRate = summary.savingsRate ?? 0;
    incomeCount = transactions.filter((t) => t.type === "INCOME").length;
    expenseCount = transactions.filter((t) => t.type === "EXPENSE").length;
  } else {
    totalIncome = transactions
      .filter((t) => t.type === "INCOME")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    totalExpense = transactions
      .filter((t) => t.type === "EXPENSE")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    totalBalance = totalIncome - totalExpense;
    monthlySavings = totalIncome - totalExpense;
    savingsRate = totalIncome > 0 ? ((monthlySavings / totalIncome) * 100).toFixed(1) : 0;
    incomeCount = transactions.filter((t) => t.type === "INCOME").length;
    expenseCount = transactions.filter((t) => t.type === "EXPENSE").length;
  }

  const cards = [
    {
      title: "Total Balance",
      amount: totalBalance,
      icon: Wallet,
      color: "emerald",
      badgeText: totalBalance >= 0 ? "Positive Net" : "Deficit",
      badgeType: totalBalance >= 0 ? "positive" : "negative",
      subtext: "Total net funds",
      iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
    },
    {
      title: "Total Income",
      amount: totalIncome,
      icon: TrendingUp,
      color: "teal",
      badgeText: `${incomeCount} deposits`,
      badgeType: "positive",
      subtext: "Active earnings & revenues",
      iconBg: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20",
    },
    {
      title: "Total Expenses",
      amount: totalExpense,
      icon: TrendingDown,
      color: "rose",
      badgeText: `${expenseCount} transactions`,
      badgeType: "neutral",
      subtext: "Total outgoing outflow",
      iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20",
    },
    {
      title: "Monthly Savings",
      amount: monthlySavings,
      icon: PiggyBank,
      color: "indigo",
      badgeText: `${savingsRate}% saved rate`,
      badgeType: monthlySavings >= 0 ? "positive" : "negative",
      subtext: "Net saved this period",
      iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        const isNegative = card.amount < 0;

        return (
          <Card
            key={idx}
            className="relative overflow-hidden group hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-xs"
          >
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.title}
                </span>
                <div className={`p-2.5 rounded-2xl ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4">
                <h3
                  className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                    isNegative ? "text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-white"
                  }`}
                >
                  {formatCurrency(card.amount)}
                </h3>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-400">{card.subtext}</span>
                <span
                  className={`inline-flex items-center gap-0.5 font-semibold px-2 py-0.5 rounded-full ${
                    card.badgeType === "positive"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                      : isNegative
                      ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400"
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {card.badgeType === "positive" ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                  {card.badgeText}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
