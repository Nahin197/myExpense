"use client";

import React, { useState, useEffect } from "react";
import { Plus, Check, WalletCards } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { useCurrency } from "@/context/CurrencyContext";

export default function AddBudgetModal({
  isOpen,
  onClose,
  onBudgetSaved,
  onBudgetError,
  budgetToEdit = null,
  categories = [],
  selectedMonth = "2026-11",
}) {
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState(11);
  const [year, setYear] = useState(2026);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { currencySymbol } = useCurrency();

  // Expense categories only
  const expenseCategories = categories.filter((c) => c.type === "EXPENSE");

  useEffect(() => {
    if (selectedMonth) {
      const [y, m] = selectedMonth.split("-");
      setMonth(parseInt(m, 10));
      setYear(parseInt(y, 10));
    }

    if (budgetToEdit) {
      setCategoryId(budgetToEdit.categoryId || "");
      setAmount(budgetToEdit.amount?.toString() || "");
      setMonth(budgetToEdit.month || 11);
      setYear(budgetToEdit.year || 2026);
    } else {
      if (expenseCategories.length > 0) {
        setCategoryId(expenseCategories[0].id);
      }
      setAmount("");
    }
    setError("");
  }, [budgetToEdit, isOpen, selectedMonth, categories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!categoryId) {
      setError("Please select an expense category.");
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Monthly budget limit must be a positive number.");
      return;
    }

    const selectedCategory = categories.find((c) => c.id === categoryId);
    const isEdit = Boolean(budgetToEdit);
    const currentSpent = budgetToEdit ? Number(budgetToEdit.spent || 0) : 0;
    const remaining = numAmount - currentSpent;
    const percentage = numAmount > 0 ? Number(((currentSpent / numAmount) * 100).toFixed(1)) : 0;

    let status = "normal";
    if (percentage >= 100) status = "exceeded";
    else if (percentage >= 80) status = "warning";

    const optimisticBudget = {
      id: budgetToEdit ? budgetToEdit.id : "temp-" + Date.now(),
      categoryId,
      categoryName: selectedCategory?.name || "Category",
      categoryIcon: selectedCategory?.icon || "Folder",
      categoryColor: selectedCategory?.color || "#3B82F6",
      amount: numAmount,
      spent: currentSpent,
      remaining,
      percentage,
      status,
      month,
      year,
    };

    // Realistic 450ms feedback delay
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 450));

    onBudgetSaved(optimisticBudget, isEdit);
    onClose();
    setLoading(false);

    // 2. Fire database persistence in background
    const url = budgetToEdit ? `/api/budgets/${budgetToEdit.id}` : "/api/budgets";
    const method = budgetToEdit ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId,
        amount: numAmount,
        month,
        year,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to save budget to database.");
        }
        return res.json();
      })
      .then((data) => {
        if (data?.budget) {
          onBudgetSaved(data.budget, isEdit);
        }
      })
      .catch((err) => {
        console.error("Background budget save error:", err);
        if (onBudgetError) {
          onBudgetError(optimisticBudget, err.message);
        }
      });
  };

  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={budgetToEdit ? "Edit Monthly Budget" : "Set Category Budget"}
      description="Define spending limits for expense categories and monitor warning levels."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-600 dark:text-rose-400 font-medium">
            {error}
          </div>
        )}

        {/* Category selector */}
        <Select
          label="Expense Category *"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          disabled={Boolean(budgetToEdit)}
        >
          {expenseCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        {/* Monthly Limit */}
        <Input
          label={`Monthly Spending Limit (${currencySymbol}) *`}
          type="number"
          step="0.01"
          min="0.01"
          placeholder="e.g. 500.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />

        {/* Month & Year grid */}
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Month *"
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value, 10))}
            disabled={Boolean(budgetToEdit)}
          >
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </Select>

          <Input
            label="Year *"
            type="number"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value, 10))}
            disabled={Boolean(budgetToEdit)}
            required
          />
        </div>

        {/* Actions */}
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            icon={budgetToEdit ? Check : Plus}
            className="shadow-sm shadow-emerald-600/30 font-semibold"
          >
            {budgetToEdit ? "Update Budget" : "Save Budget"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
