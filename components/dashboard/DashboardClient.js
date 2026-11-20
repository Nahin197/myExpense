"use client";

import React, { useState, useEffect, useCallback } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import SummaryCards from "@/components/dashboard/SummaryCards";
import IncomeExpenseChart from "@/components/dashboard/IncomeExpenseChart";
import CategoryPieChart from "@/components/dashboard/CategoryPieChart";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import BudgetProgress from "@/components/dashboard/BudgetProgress";
import SavingsGoalList from "@/components/dashboard/SavingsGoalList";
import AddTransactionModal from "@/components/dashboard/AddTransactionModal";
import TransactionsView from "@/components/transactions/TransactionsView";
import CategoriesView from "@/components/categories/CategoriesView";
import BudgetsView from "@/components/budgets/BudgetsView";
import SavingsView from "@/components/savings/SavingsView";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function DashboardClient() {
  const { user, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("2026-11");

  // Real Database State
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);

    try {
      const [yearStr, monthStr] = selectedMonth.split("-");
      const month = parseInt(monthStr, 10);
      const year = parseInt(yearStr, 10);

      const [catRes, txRes, sumRes, anaRes, budRes, savRes] = await Promise.all([
        fetch("/api/categories"),
        fetch(`/api/transactions?limit=7&sortBy=date&sortOrder=desc`),
        fetch(`/api/dashboard/summary?month=${month}&year=${year}`),
        fetch(`/api/dashboard/analytics?month=${month}&year=${year}`),
        fetch(`/api/budgets?month=${month}&year=${year}`),
        fetch(`/api/savings-goals`),
      ]);

      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData.categories || []);
      }

      if (txRes.ok) {
        const txData = await txRes.json();
        setTransactions(
          (txData.transactions || []).map((t) => ({
            ...t,
            categoryName: t.category?.name || "Other",
            categoryColor: t.category?.color || "#94A3B8",
          }))
        );
      }

      if (sumRes.ok) {
        const sumData = await sumRes.json();
        setSummary(sumData.summary || null);
      }

      if (anaRes.ok) {
        const anaData = await anaRes.json();
        setAnalytics(anaData || null);
      }

      if (budRes.ok) {
        const budData = await budRes.json();
        setBudgets(budData.budgets || []);
      }

      if (savRes.ok) {
        const savData = await savRes.json();
        setSavingsGoals(savData.goals || []);
      }
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoadingData(false);
    }
  }, [user, selectedMonth]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, selectedMonth, loadDashboardData]);

  // When a transaction is created via modal
  const handleAddTransactionSuccess = (newTx) => {
    showToast(`Added "${newTx.title}" successfully!`);
    loadDashboardData();
  };

  // Delete transaction from recent transactions list
  const handleDeleteTransaction = async (id) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Transaction removed.");
        loadDashboardData();
      }
    } catch (err) {
      console.error("Delete transaction failed:", err);
    }
  };

  if (authLoading) {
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

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 transition-all duration-300">
        <Header
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
        />

        {/* Dynamic Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto w-full">
          {activeTab === "dashboard" && (
            <>
              {/* Summary Cards */}
              <SummaryCards transactions={transactions} summary={summary} />

              {/* Analytics Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                  <IncomeExpenseChart
                    data={
                      analytics?.monthlyTrend?.length
                        ? analytics.monthlyTrend
                        : [
                            { month: "Jun", income: 0, expense: 0, savings: 0 },
                            { month: "Jul", income: 0, expense: 0, savings: 0 },
                            { month: "Aug", income: 0, expense: 0, savings: 0 },
                            { month: "Sep", income: 0, expense: 0, savings: 0 },
                            { month: "Oct", income: 0, expense: 0, savings: 0 },
                            { month: "Nov", income: 0, expense: 0, savings: 0 },
                          ]
                    }
                  />
                </div>
                <div className="lg:col-span-5">
                  <CategoryPieChart transactions={transactions} />
                </div>
              </div>

              {/* Bottom Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7">
                  <RecentTransactions
                    transactions={transactions}
                    onDeleteTransaction={handleDeleteTransaction}
                  />
                </div>
                <div className="lg:col-span-5 space-y-6">
                  <BudgetProgress budgets={budgets} />
                  <SavingsGoalList goals={savingsGoals} />
                </div>
              </div>
            </>
          )}

          {activeTab === "transactions" && (
            <TransactionsView
              onOpenAddModal={() => setIsAddModalOpen(true)}
              categories={categories}
            />
          )}

          {activeTab === "categories" && (
            <CategoriesView onCategoryChange={loadDashboardData} />
          )}

          {activeTab === "budgets" && (
            <BudgetsView
              categories={categories}
              onBudgetChange={loadDashboardData}
            />
          )}

          {activeTab === "savings" && (
            <SavingsView onGoalChange={loadDashboardData} />
          )}

          {activeTab !== "dashboard" &&
            activeTab !== "transactions" &&
            activeTab !== "categories" &&
            activeTab !== "budgets" &&
            activeTab !== "savings" && (
              <div className="p-8 sm:p-12 text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
                <div className="inline-flex p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-bold capitalize text-slate-800 dark:text-white">
                  {activeTab} Module
                </h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  This module backend is configured and will be connected in Phase 6.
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
        onAddTransaction={handleAddTransactionSuccess}
        categories={categories}
      />
    </div>
  );
}
