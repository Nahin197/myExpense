"use client";

import React, { useState, useEffect } from "react";
import {
  WalletCards,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  Calendar,
  Check,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import AddBudgetModal from "./AddBudgetModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function BudgetsView({
  categories = [],
  initialBudgets = [],
  onBudgetChange,
  showToast,
  selectedMonth: propSelectedMonth,
  onMonthChange,
}) {
  const [selectedMonth, setSelectedMonth] = useState(propSelectedMonth || "2026-11");
  const [budgets, setBudgets] = useState(initialBudgets);
  const [totalMonthlyExpense, setTotalMonthlyExpense] = useState(null);
  const [loading, setLoading] = useState(initialBudgets.length === 0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [budgetToEdit, setBudgetToEdit] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, categoryName: "" });
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const months = [
    { value: "2026-11", label: "November 2026" },
    { value: "2026-10", label: "October 2026" },
    { value: "2026-09", label: "September 2026" },
    { value: "2026-08", label: "August 2026" },
  ];

  // Sync internal state when initialBudgets or propSelectedMonth change
  useEffect(() => {
    if (initialBudgets) {
      setBudgets(initialBudgets);
    }
  }, [initialBudgets]);

  useEffect(() => {
    if (propSelectedMonth && propSelectedMonth !== selectedMonth) {
      setSelectedMonth(propSelectedMonth);
    }
  }, [propSelectedMonth]);

  const fetchBudgets = async () => {
    if (budgets.length === 0) {
      setLoading(true);
    }
    try {
      const [year, month] = selectedMonth.split("-");
      const res = await fetch(`/api/budgets?month=${month}&year=${year}`);
      if (res.ok) {
        const data = await res.json();
        setBudgets(data.budgets || []);
        if (typeof data.totalMonthlyExpense === "number") {
          setTotalMonthlyExpense(data.totalMonthlyExpense);
        }
      }
    } catch (err) {
      console.error("Failed to load budgets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, [selectedMonth]);

  const handleOpenAdd = () => {
    setBudgetToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b) => {
    setBudgetToEdit(b);
    setIsModalOpen(true);
  };

  const handleBudgetSaved = (savedBudget, isEdit) => {
    setBudgets((prev) => {
      const exists = prev.some((b) => b.id === savedBudget.id || b.categoryId === savedBudget.categoryId);
      if (exists) {
        return prev.map((b) =>
          b.id === savedBudget.id || b.categoryId === savedBudget.categoryId ? savedBudget : b
        );
      }
      return [savedBudget, ...prev];
    });
    if (onBudgetChange) onBudgetChange();
    const catName = categories.find((c) => c.id === savedBudget.categoryId)?.name || "Category";
    if (showToast) {
      showToast(isEdit ? `Updated budget for ${catName}!` : `Created budget for ${catName}!`, "success");
    } else {
      setSuccessMessage("Budget saved successfully!");
      setTimeout(() => setSuccessMessage(""), 4000);
    }
    setTimeout(fetchBudgets, 1500);
  };

  const handleBudgetError = (optimisticBudget, errorMsg) => {
    setBudgets((prev) => prev.filter((b) => b.id !== optimisticBudget.id));
    if (showToast) {
      showToast(`⚠️ Database error: ${errorMsg}. Budget was safely rolled back.`, "error");
    } else {
      setErrorMessage(`⚠️ Database error: ${errorMsg}. Budget was safely rolled back.`);
      setTimeout(() => setErrorMessage(""), 6000);
    }
    fetchBudgets();
  };

  const requestDelete = (id, categoryName) => {
    setDeleteConfirm({ isOpen: true, id, categoryName });
  };

  const handleConfirmDelete = async () => {
    const { id, categoryName } = deleteConfirm;
    if (!id) return;
    setDeleteConfirm({ isOpen: false, id: null, categoryName: "" });

    // Instant optimistic removal from UI (0ms)
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    if (onBudgetChange) onBudgetChange();
    if (showToast) {
      showToast(`Removed budget for ${categoryName}`, "delete");
    } else {
      setSuccessMessage(`Removed budget for ${categoryName}.`);
      setTimeout(() => setSuccessMessage(""), 4000);
    }

    try {
      const res = await fetch(`/api/budgets/${id}`, { method: "DELETE" });
      if (!res.ok) {
        if (showToast) showToast(`Failed to remove budget for ${categoryName}. Reverting...`, "error");
        fetchBudgets();
      }
    } catch (err) {
      if (showToast) showToast(`Network error removing budget for ${categoryName}.`, "error");
      fetchBudgets();
    }
  };

  // Calculations for summary cards
  const totalBudgeted = budgets.reduce((sum, b) => sum + Number(b.amount || 0), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + Number(b.spent || 0), 0);
  const totalRemaining = totalBudgeted - totalSpent;
  const exceededCount = budgets.filter((b) => b.status === "exceeded").length;
  const warningCount = budgets.filter((b) => b.status === "warning").length;

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-xs font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Budget Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Set category limits, monitor real-time spending, and prevent budget overruns
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Month Selector */}
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              value={selectedMonth}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedMonth(val);
                if (onMonthChange) onMonthChange(val);
              }}
              className="pl-9 pr-8 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <Button
            onClick={handleOpenAdd}
            icon={Plus}
            variant="primary"
            className="shadow-sm shadow-emerald-600/30 font-semibold"
          >
            Set Budget
          </Button>
        </div>
      </div>

      {/* Budget Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Allocated
          </span>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(totalBudgeted)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Across {budgets.length} categories</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Budgeted Spending
          </span>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(totalSpent)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {totalBudgeted > 0
              ? `${((totalSpent / totalBudgeted) * 100).toFixed(1)}% of budget utilized`
              : "No active limits"}
          </p>
          {totalMonthlyExpense !== null && totalMonthlyExpense > totalSpent && (
            <p className="mt-1 text-[11px] text-slate-400">
              Total monthly out: {formatCurrency(totalMonthlyExpense)}
            </p>
          )}
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Remaining Budget
          </span>
          <h3
            className={`mt-2 text-2xl font-bold ${
              totalRemaining < 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {formatCurrency(totalRemaining)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {totalRemaining >= 0 ? "Under overall budget" : "Overall budget exceeded"}
          </p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Warning Alerts
          </span>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`text-2xl font-bold ${
                exceededCount > 0 ? "text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-white"
              }`}
            >
              {exceededCount}
            </span>
            <span className="text-xs text-slate-400">exceeded,</span>
            <span
              className={`text-2xl font-bold ${
                warningCount > 0 ? "text-amber-500" : "text-slate-900 dark:text-white"
              }`}
            >
              {warningCount}
            </span>
            <span className="text-xs text-slate-400">warning</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">3-tier threshold tracking</p>
        </Card>
      </div>

      {/* Budgets List / Grid */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center text-slate-400">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-xs font-medium">Calculating budget spending from transactions...</p>
        </div>
      ) : budgets.length === 0 ? (
        <Card className="p-12 text-center text-slate-400 space-y-3">
          <WalletCards className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No budgets created for this month.
          </p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Set your first monthly spending limit to monitor expenses and prevent overspending.
          </p>
          <Button onClick={handleOpenAdd} icon={Plus} size="sm">
            Set Category Budget
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {budgets.map((b) => {
            const limit = Number(b.amount || 0);
            const spent = Number(b.spent || 0);
            const remaining = limit - spent;
            const percentage =
              typeof b.percentage === "number" && !isNaN(b.percentage)
                ? b.percentage
                : limit > 0
                ? Number(((spent / limit) * 100).toFixed(1))
                : 0;
            const clampedPercent = Math.min(Math.max(0, percentage), 100);

            let statusVariant = "success";
            let barColor = "bg-emerald-500";
            let StatusIcon = CheckCircle2;
            let statusText = "On Track";

            if (b.status === "exceeded") {
              statusVariant = "danger";
              barColor = "bg-rose-500";
              StatusIcon = AlertCircle;
              statusText = "Budget Exceeded";
            } else if (b.status === "warning") {
              statusVariant = "warning";
              barColor = "bg-amber-500";
              StatusIcon = AlertTriangle;
              statusText = "Near Limit (≥80%)";
            }

            return (
              <Card
                key={b.id}
                className="p-5 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: b.categoryColor || "#10B981" }}
                      />
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">
                        {b.categoryName}
                      </h4>
                    </div>

                    <Badge variant={statusVariant} size="sm">
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {statusText}
                    </Badge>
                  </div>

                  {/* Progress Numbers */}
                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(spent)}
                      </span>
                      <span className="text-xs text-slate-400 ml-1.5">
                        of {formatCurrency(limit)}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {percentage}%
                    </span>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="mt-2.5 w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${clampedPercent}%` }}
                    />
                  </div>

                  {/* Remaining / Over Indicator */}
                  <div className="mt-2 text-xs flex items-center justify-between text-slate-500">
                    <span>
                      {b.status === "exceeded" ? (
                        <span className="text-rose-500 font-semibold">
                          Over by {formatCurrency(Math.abs(remaining))}
                        </span>
                      ) : (
                        <span>
                          Remaining: <strong className="text-slate-700 dark:text-slate-200">{formatCurrency(remaining)}</strong>
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Month: {b.month}/{b.year}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-1">
                  <button
                    onClick={() => handleOpenEdit(b)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Edit budget limit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => requestDelete(b.id, b.categoryName)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                    title="Delete budget"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Budget Modal */}
      <AddBudgetModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onBudgetSaved={handleBudgetSaved}
        onBudgetError={handleBudgetError}
        budgetToEdit={budgetToEdit}
        categories={categories}
        selectedMonth={selectedMonth}
      />

      {/* Custom Confirmation Alert Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, id: null, categoryName: "" })}
        onConfirm={handleConfirmDelete}
        title="Remove Budget"
        description={`Are you sure you want to remove the budget limit for ${deleteConfirm.categoryName}?`}
        confirmText="Remove"
        variant="danger"
      />
    </div>
  );
}
