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
import ReportsView from "@/components/reports/ReportsView";
import SettingsView from "@/components/settings/SettingsView";
import { CheckCircle2, AlertCircle } from "lucide-react";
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
  const [toast, setToast] = useState(null); // { message: string, type: "success" | "error" }

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, type === "error" ? 6000 : 3500);
  };

  // Instant UI hydration from sessionStorage cache to eliminate 4-second initial blank wait
  useEffect(() => {
    try {
      const cached = sessionStorage.getItem(`spendwise_overview_${selectedMonth}`);
      if (cached) {
        const data = JSON.parse(cached);
        if (data.categories) setCategories(data.categories);
        if (data.transactions) setTransactions(data.transactions);
        if (data.summary) setSummary(data.summary);
        if (data.analytics) setAnalytics(data.analytics);
        if (data.budgets) setBudgets(data.budgets);
        if (data.savingsGoals) setSavingsGoals(data.savingsGoals);
        setLoadingData(false);
      }
    } catch {}
  }, [selectedMonth]);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;

    try {
      const [yearStr, monthStr] = selectedMonth.split("-");
      const month = parseInt(monthStr, 10);
      const year = parseInt(yearStr, 10);

      // Fetch unified overview in a single network roundtrip
      const res = await fetch(`/api/dashboard/overview?month=${month}&year=${year}`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
        setTransactions(
          (data.transactions || []).map((t) => ({
            ...t,
            categoryName: t.category?.name || t.categoryName || "Other",
            categoryColor: t.category?.color || t.categoryColor || "#94A3B8",
          }))
        );
        setSummary(data.summary || null);
        setAnalytics(data.analytics || null);
        setBudgets(data.budgets || []);
        setSavingsGoals(data.savingsGoals || []);

        try {
          sessionStorage.setItem(`spendwise_overview_${selectedMonth}`, JSON.stringify(data));
        } catch {}
      }
    } catch (err) {
      console.error("Failed to load dashboard overview data:", err);
    } finally {
      setLoadingData(false);
    }
  }, [user, selectedMonth]);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, selectedMonth, loadDashboardData]);

  // Instant Optimistic Transaction addition (0ms UI update)
  const handleAddTransactionSuccess = (newTx) => {
    // 1. Immediately update recent transactions list
    setTransactions((prev) => [newTx, ...prev.filter((t) => t.id !== newTx.id)]);

    // 2. Immediately recalculate summary metrics in memory
    setSummary((prev) => {
      if (!prev) return prev;
      const amt = Number(newTx.amount || 0);
      const isExpense = newTx.type === "EXPENSE";
      const totalIncome = prev.totalIncome + (isExpense ? 0 : amt);
      const totalExpense = prev.totalExpense + (isExpense ? amt : 0);
      const monthlyIncome = prev.monthlyIncome + (isExpense ? 0 : amt);
      const monthlyExpense = prev.monthlyExpense + (isExpense ? amt : 0);
      const totalBalance = totalIncome - totalExpense;
      const monthlySavings = monthlyIncome - monthlyExpense;
      const savingsRate =
        monthlyIncome > 0
          ? Number(((monthlySavings / monthlyIncome) * 100).toFixed(1))
          : 0;

      return {
        ...prev,
        totalBalance,
        totalIncome,
        totalExpense,
        monthlyIncome,
        monthlyExpense,
        monthlySavings,
        savingsRate,
        transactionCount: prev.transactionCount + 1,
        totalTransactions: (prev.totalTransactions ?? prev.transactionCount ?? 0) + 1,
      };
    });

    // 3. Immediately update matching budget progress in memory
    if (newTx.type === "EXPENSE") {
      setBudgets((prev) =>
        prev.map((b) => {
          if (b.categoryId === newTx.categoryId) {
            const newSpent = Number(b.spent) + Number(newTx.amount);
            const remaining = Number(b.amount) - newSpent;
            const percentage = b.amount > 0 ? (newSpent / b.amount) * 100 : 0;
            let status = "normal";
            if (percentage >= 100) status = "exceeded";
            else if (percentage >= 80) status = "warning";
            return {
              ...b,
              spent: newSpent,
              remaining,
              percentage: Number(percentage.toFixed(1)),
              status,
            };
          }
          return b;
        })
      );
    }

    showToast(`Added "${newTx.title}" successfully!`);
    // Re-sync with database in background
    setTimeout(() => {
      loadDashboardData();
    }, 1500);
  };

  // Rollback on database failure
  const handleTransactionError = (optimisticTx, errorMessage) => {
    // 1. Remove failed transaction from list
    setTransactions((prev) => prev.filter((t) => t.id !== optimisticTx.id));

    // 2. Roll back summary calculations in memory
    setSummary((prev) => {
      if (!prev) return prev;
      const amt = Number(optimisticTx.amount || 0);
      const isExpense = optimisticTx.type === "EXPENSE";
      const totalIncome = prev.totalIncome - (isExpense ? 0 : amt);
      const totalExpense = prev.totalExpense - (isExpense ? amt : 0);
      const monthlyIncome = prev.monthlyIncome - (isExpense ? 0 : amt);
      const monthlyExpense = prev.monthlyExpense - (isExpense ? amt : 0);
      const totalBalance = totalIncome - totalExpense;
      const monthlySavings = monthlyIncome - monthlyExpense;
      const savingsRate =
        monthlyIncome > 0
          ? Number(((monthlySavings / monthlyIncome) * 100).toFixed(1))
          : 0;

      return {
        ...prev,
        totalBalance,
        totalIncome,
        totalExpense,
        monthlyIncome,
        monthlyExpense,
        monthlySavings,
        savingsRate,
        transactionCount: Math.max(0, prev.transactionCount - 1),
        totalTransactions: Math.max(0, (prev.totalTransactions ?? prev.transactionCount ?? 1) - 1),
      };
    });

    // 3. Roll back budget if expense
    if (optimisticTx.type === "EXPENSE") {
      setBudgets((prev) =>
        prev.map((b) => {
          if (b.categoryId === optimisticTx.categoryId) {
            const newSpent = Math.max(0, Number(b.spent) - Number(optimisticTx.amount));
            const remaining = Number(b.amount) - newSpent;
            const percentage = b.amount > 0 ? (newSpent / b.amount) * 100 : 0;
            let status = "normal";
            if (percentage >= 100) status = "exceeded";
            else if (percentage >= 80) status = "warning";
            return {
              ...b,
              spent: newSpent,
              remaining,
              percentage: Number(percentage.toFixed(1)),
              status,
            };
          }
          return b;
        })
      );
    }

    // 4. Notify user with prominent red error toast
    showToast(
      `⚠️ Database error: Could not save "${optimisticTx.title}". Changes were safely rolled back.`,
      "error"
    );
  };

  // Instant Optimistic Transaction deletion (0ms UI update)
  const handleDeleteTransaction = async (id) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    const targetTx = transactions.find((t) => t.id === id);
    // Remove immediately from UI
    setTransactions((prev) => prev.filter((t) => t.id !== id));

    if (targetTx) {
      setSummary((prev) => {
        if (!prev) return prev;
        const amt = Number(targetTx.amount || 0);
        const isExpense = targetTx.type === "EXPENSE";
        const totalIncome = prev.totalIncome - (isExpense ? 0 : amt);
        const totalExpense = prev.totalExpense - (isExpense ? amt : 0);
        const monthlyIncome = prev.monthlyIncome - (isExpense ? 0 : amt);
        const monthlyExpense = prev.monthlyExpense - (isExpense ? amt : 0);
        const totalBalance = totalIncome - totalExpense;
        const monthlySavings = monthlyIncome - monthlyExpense;
        const savingsRate =
          monthlyIncome > 0
            ? Number(((monthlySavings / monthlyIncome) * 100).toFixed(1))
            : 0;

        return {
          ...prev,
          totalBalance,
          totalIncome,
          totalExpense,
          monthlyIncome,
          monthlyExpense,
          monthlySavings,
          savingsRate,
          transactionCount: Math.max(0, prev.transactionCount - 1),
          totalTransactions: Math.max(0, (prev.totalTransactions ?? prev.transactionCount ?? 1) - 1),
        };
      });
    }

    showToast("Transaction removed.");

    try {
      await fetch(`/api/transactions/${id}`, { method: "DELETE" });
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
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl text-xs font-semibold animate-in slide-in-from-bottom-5 duration-300 border ${
            toast.type === "error"
              ? "bg-rose-950/95 text-rose-200 border-rose-500/60 shadow-rose-950/60"
              : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-700 dark:border-slate-200"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Responsive Sidebar with real dynamic transaction count badge */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        transactionCount={summary?.totalTransactions ?? summary?.transactionCount ?? transactions.length}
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
              initialTransactions={transactions}
            />
          )}

          {activeTab === "categories" && (
            <CategoriesView
              initialCategories={categories}
              onCategoryChange={loadDashboardData}
            />
          )}

          {activeTab === "budgets" && (
            <BudgetsView
              categories={categories}
              initialBudgets={budgets}
              onBudgetChange={loadDashboardData}
            />
          )}

          {activeTab === "savings" && (
            <SavingsView
              initialGoals={savingsGoals}
              onGoalChange={loadDashboardData}
            />
          )}

          {activeTab === "reports" && <ReportsView />}

          {activeTab === "settings" && <SettingsView />}
        </main>
      </div>

      {/* Add Transaction Modal */}
      <AddTransactionModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddTransaction={handleAddTransactionSuccess}
        onAddTransactionError={handleTransactionError}
        categories={categories}
      />
    </div>
  );
}
