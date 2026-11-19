"use client";

import React, { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import SummaryCards from "@/components/dashboard/SummaryCards";
import IncomeExpenseChart from "@/components/dashboard/IncomeExpenseChart";
import CategoryPieChart from "@/components/dashboard/CategoryPieChart";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import BudgetProgress from "@/components/dashboard/BudgetProgress";
import SavingsGoalList from "@/components/dashboard/SavingsGoalList";
import AddTransactionModal from "@/components/dashboard/AddTransactionModal";
import {
  INITIAL_TRANSACTIONS,
  INITIAL_BUDGETS,
  INITIAL_SAVINGS_GOALS,
  MONTHLY_ANALYTICS_DATA,
} from "@/lib/mock-data";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function DashboardClient() {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("2026-11");

  // In-memory interactive state for Phase 1 prototype
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [budgets, setBudgets] = useState(INITIAL_BUDGETS);
  const [savingsGoals, setSavingsGoals] = useState(INITIAL_SAVINGS_GOALS);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Add new transaction and update category budget spending dynamically
  const handleAddTransaction = (newTx) => {
    setTransactions((prev) => [newTx, ...prev]);

    // If it's an expense, update corresponding budget category spent
    if (newTx.type === "EXPENSE") {
      setBudgets((prevBudgets) =>
        prevBudgets.map((b) => {
          if (b.categoryId === newTx.categoryId) {
            return {
              ...b,
              spent: Number(b.spent || 0) + Number(newTx.amount || 0),
            };
          }
          return b;
        })
      );
    }

    showToast(`Added "${newTx.title}" successfully!`);
  };

  // Delete transaction
  const handleDeleteTransaction = (id) => {
    const tx = transactions.find((t) => t.id === id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));

    if (tx && tx.type === "EXPENSE") {
      setBudgets((prevBudgets) =>
        prevBudgets.map((b) => {
          if (b.categoryId === tx.categoryId) {
            return {
              ...b,
              spent: Math.max(0, Number(b.spent || 0) - Number(tx.amount || 0)),
            };
          }
          return b;
        })
      );
    }

    showToast("Transaction removed.");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Loading SpendWise...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xl text-xs font-semibold animate-in slide-in-from-bottom-5 duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Responsive Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area (offset by 288px on large screens for sidebar) */}
      <div className="flex-1 flex flex-col lg:pl-72 transition-all duration-300">
        <Header
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
        />

        {/* Dashboard Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto w-full">
          {activeTab === "dashboard" ? (
            <>
              {/* Summary Cards */}
              <SummaryCards transactions={transactions} />

              {/* Analytics Section: Income vs Expense & Category Pie */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                  <IncomeExpenseChart data={MONTHLY_ANALYTICS_DATA} />
                </div>
                <div className="lg:col-span-5">
                  <CategoryPieChart transactions={transactions} />
                </div>
              </div>

              {/* Bottom Section: Recent Transactions & Budget/Savings */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Transactions Table */}
                <div className="lg:col-span-7">
                  <RecentTransactions
                    transactions={transactions}
                    onDeleteTransaction={handleDeleteTransaction}
                  />
                </div>

                {/* Right Column: Budgets and Savings Goals */}
                <div className="lg:col-span-5 space-y-6">
                  <BudgetProgress budgets={budgets} />
                  <SavingsGoalList goals={savingsGoals} />
                </div>
              </div>
            </>
          ) : (
            /* Sub-module View Placeholder */
            <div className="p-8 sm:p-12 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
              <div className="inline-flex p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold capitalize text-slate-800 dark:text-white">
                {activeTab} Module
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                This module UI is pre-configured and ready to connect to Prisma ORM and API route handlers in Phase 2 through Phase 6.
              </p>
              <button
                onClick={() => setActiveTab("dashboard")}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                Return to Dashboard Overview
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Add Transaction Modal */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddTransaction={handleAddTransaction}
      />
    </div>
  );
}
