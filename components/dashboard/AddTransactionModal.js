"use client";

import React, { useState, useEffect } from "react";
import { Plus, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { PAYMENT_METHODS } from "@/lib/mock-data";
import { useCurrency } from "@/context/CurrencyContext";

export default function AddTransactionModal({
  isOpen,
  onClose,
  onAddTransaction,
  onAddTransactionSuccess,
  onAddTransactionError,
  categories: propCategories = [],
}) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("EXPENSE");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("2026-11-20");
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { currencySymbol } = useCurrency();
  const [categories, setCategories] = useState(propCategories);

  // Fetch categories if not provided
  useEffect(() => {
    if (propCategories.length > 0) {
      setCategories(propCategories);
    } else if (isOpen) {
      fetch("/api/categories")
        .then((res) => res.json())
        .then((data) => {
          if (data.categories) setCategories(data.categories);
        })
        .catch(console.error);
    }
  }, [propCategories, isOpen]);

  // Set default category when type or categories change
  useEffect(() => {
    const matching = categories.filter((c) => c.type === type);
    if (matching.length > 0 && (!categoryId || !matching.some((c) => c.id === categoryId))) {
      setCategoryId(matching[0].id);
    }
  }, [type, categories]);

  const availableCategories = categories.filter((c) => c.type === type);

  const handleTypeChange = (newType) => {
    setType(newType);
    const matching = categories.filter((c) => c.type === newType);
    if (matching.length > 0) setCategoryId(matching[0].id);
  };

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = "Transaction title is required.";
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      errs.amount = "Amount must be a positive number greater than zero.";
    }
    if (!categoryId) errs.category = "Please select a category.";
    if (!date) errs.date = "Please select a valid date.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    const matchedCat = categories.find((c) => c.id === categoryId);
    const parsedAmount = parseFloat(amount);
    const optimisticTx = {
      id: "temp-" + Date.now(),
      title: title.trim(),
      amount: parsedAmount,
      type,
      categoryId,
      categoryName: matchedCat?.name || "Other",
      categoryColor: matchedCat?.color || "#94A3B8",
      categoryIcon: matchedCat?.icon || "Folder",
      category: matchedCat,
      date: date || new Date().toISOString(),
      paymentMethod,
      note: note.trim() || undefined,
    };

    // Realistic, satisfying 450ms micro-interaction delay so the user feels the save
    await new Promise((resolve) => setTimeout(resolve, 450));

    onAddTransaction(optimisticTx);
    onClose();
    setLoading(false);

    // Reset fields
    setTitle("");
    setAmount("");
    setNote("");
    setErrors({});

    // Fire database persistence in background
    fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: optimisticTx.title,
        amount: parsedAmount,
        type,
        categoryId,
        date: optimisticTx.date,
        paymentMethod,
        note: optimisticTx.note,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to persist transaction to database.");
        }
        return res.json();
      })
      .then((data) => {
        if (data?.transaction && onAddTransactionSuccess) {
          onAddTransactionSuccess(data.transaction, optimisticTx.id);
        }
      })
      .catch((err) => {
        console.error("Background transaction save error:", err);
        if (onAddTransactionError) {
          onAddTransactionError(optimisticTx, err.message);
        }
      });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Transaction"
      description="Record an income or expense into your PostgreSQL database"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.form && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-600 dark:text-rose-400 font-medium">
            {errors.form}
          </div>
        )}

        {/* Type selector toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
          <button
            type="button"
            onClick={() => handleTypeChange("EXPENSE")}
            className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              type === "EXPENSE"
                ? "bg-rose-500 text-white shadow-sm shadow-rose-500/30"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("INCOME")}
            className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              type === "INCOME"
                ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            Income
          </button>
        </div>

        {/* Title */}
        <Input
          label="Transaction Title *"
          placeholder="e.g. Grocery shopping, Freelance payout, Dinner"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
          required
        />

        {/* Amount & Date Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={`Amount (${currencySymbol}) *`}
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            error={errors.amount}
            required
          />

          <Input
            label="Date *"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            error={errors.date}
            required
          />
        </div>

        {/* Category & Payment Method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Category *"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            error={errors.category}
          >
            {availableCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Select>

          <Select
            label="Payment Method *"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </Select>
        </div>

        {/* Optional Note */}
        <Input
          label="Note (Optional)"
          placeholder="Add short notes or remarks..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        {/* Form Actions */}
        <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            icon={Plus}
            className="shadow-sm shadow-emerald-600/30 font-semibold"
          >
            Save Transaction
          </Button>
        </div>
      </form>
    </Modal>
  );
}
