"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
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
import { CheckCircle2, AlertCircle, Trash2, X } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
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
  const [toast, setToast] = useState(null); // { message: string, type: "success" | "error" | "delete", title?: string }
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, title: "" });
  const toastTimeoutRef = useRef(null);

  const showToast = useCallback((message, type = "success", title = null) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToast({ message, type, title });
    const duration = type === "error" ? 6000 : type === "delete" ? 4000 : 3500;
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
    }, duration);
  }, []);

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

  // Request delete (opens custom Confirm Alert Dialog)
  const requestDeleteTransaction = (id) => {
    const targetTx = transactions.find((t) => t.id === id);
    setDeleteConfirm({
      isOpen: true,
      id,
      title: targetTx?.title || "this transaction",
    });
  };

  // Instant Optimistic Transaction deletion upon confirmation (0ms UI update)
  const handleConfirmDeleteTransaction = async () => {
    const id = deleteConfirm.id;
    if (!id) return;
    setDeleteConfirm({ isOpen: false, id: null, title: "" });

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

      // Roll back matching budget spent in memory if expense
      if (targetTx.type === "EXPENSE") {
        setBudgets((prev) =>
          prev.map((b) => {
            if (b.categoryId === targetTx.categoryId) {
              const newSpent = Math.max(0, Number(b.spent || 0) - Number(targetTx.amount || 0));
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
    }

    showToast(`Deleted transaction "${targetTx?.title || "Item"}"`, "delete");

    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Database error: Could not delete transaction. Reverting...", "error");
        loadDashboardData();
      }
    } catch (err) {
      console.error("Delete transaction failed:", err);
      showToast("Network error deleting transaction.", "error");
      loadDashboardData();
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
      {/* Floating Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 right-4 sm:right-6 left-4 sm:left-auto max-w-md z-50 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-2xl text-xs backdrop-blur-md transition-all duration-300 border animate-in slide-in-from-bottom-5 fade-in ${
            toast.type === "delete"
              ? "bg-slate-900/95 dark:bg-slate-900/95 text-slate-100 border-rose-500/40 shadow-rose-950/40"
              : toast.type === "error"
              ? "bg-rose-950/95 text-rose-100 border-rose-500/60 shadow-rose-950/60"
              : "bg-slate-900/95 dark:bg-slate-900/95 text-slate-100 border-emerald-500/40 shadow-emerald-950/40"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {toast.type === "delete" ? (
              <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
                <Trash2 className="w-4 h-4" />
              </div>
            ) : toast.type === "error" ? (
              <div className="w-8 h-8 rounded-xl bg-rose-500/25 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/40">
                <AlertCircle className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  toast.type === "delete"
                    ? "text-rose-400"
                    : toast.type === "error"
                    ? "text-rose-400"
                    : "text-emerald-400"
                }`}
              >
                {toast.title || (toast.type === "delete" ? "Item Deleted" : toast.type === "error" ? "Alert" : "Success")}
              </span>
              <span className="text-xs font-medium text-slate-200 truncate">{toast.message}</span>
            </div>
          </div>

          <button
            onClick={() => setToast(null)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors ml-2 cursor-pointer shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Responsive Sidebar with real dynamic transaction count badge & live Smart Tip */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        transactionCount={summary?.totalTransactions ?? summary?.transactionCount ?? transactions.length}
        savingsRate={summary?.savingsRate ?? 0}
        monthlyIncome={summary?.monthlyIncome ?? 0}
        monthlyExpense={summary?.monthlyExpense ?? 0}
        selectedMonth={selectedMonth}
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
                    onDeleteTransaction={requestDeleteTransaction}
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
              showToast={showToast}
              onTransactionChange={loadDashboardData}
            />
          )}

          {activeTab === "categories" && (
            <CategoriesView
              initialCategories={categories}
              onCategoryChange={loadDashboardData}
              showToast={showToast}
            />
          )}

          {activeTab === "budgets" && (
            <BudgetsView
              categories={categories}
              initialBudgets={budgets}
              onBudgetChange={loadDashboardData}
              showToast={showToast}
              selectedMonth={selectedMonth}
              onMonthChange={setSelectedMonth}
            />
          )}

          {activeTab === "savings" && (
            <SavingsView
              initialGoals={savingsGoals}
              onGoalChange={loadDashboardData}
              showToast={showToast}
            />
          )}

          {activeTab === "reports" && <ReportsView />}

          {activeTab === "settings" && <SettingsView showToast={showToast} />}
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

      {/* Custom Confirmation Alert Dialog for Deletion */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, id: null, title: "" })}
        onConfirm={handleConfirmDeleteTransaction}
        title="Delete Transaction"
        description={`Are you sure you want to delete "${deleteConfirm.title}"? This record will be permanently removed.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
