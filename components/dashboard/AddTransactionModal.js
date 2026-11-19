"use client";

import React, { useState } from "react";
import { Plus, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { DEFAULT_CATEGORIES, PAYMENT_METHODS } from "@/lib/mock-data";

export default function AddTransactionModal({ isOpen, onClose, onAddTransaction }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("EXPENSE"); // "INCOME" or "EXPENSE"
  const [categoryId, setCategoryId] = useState("cat-exp-1");
  const [date, setDate] = useState("2026-11-20");
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});

  // Filter categories by selected type
  const availableCategories = DEFAULT_CATEGORIES.filter((c) => c.type === type);

  // Sync category when type changes
  const handleTypeChange = (newType) => {
    setType(newType);
    const firstCat = DEFAULT_CATEGORIES.find((c) => c.type === newType);
    if (firstCat) setCategoryId(firstCat.id);
  };

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = "Transaction title is required";
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      errs.amount = "Amount must be a positive number greater than 0";
    }
    if (!categoryId) errs.category = "Please select a category";
    if (!date) errs.date = "Please select a valid date";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedCategory = DEFAULT_CATEGORIES.find((c) => c.id === categoryId);

    const newTx = {
      id: `tx-${Date.now()}`,
      title: title.trim(),
      amount: parseFloat(amount),
      type,
      categoryId,
      categoryName: selectedCategory ? selectedCategory.name : "Other",
      categoryColor: selectedCategory ? selectedCategory.color : "#94A3B8",
      date,
      paymentMethod,
      note: note.trim() || undefined,
    };

    onAddTransaction(newTx);
    onClose();

    // Reset form
    setTitle("");
    setAmount("");
    setNote("");
    setErrors({});
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Transaction"
      description="Record an income or expense with category and payment details"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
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
          placeholder="e.g. Grocery shopping, Client payment, Dinner"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
        />

        {/* Amount & Date Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Amount ($) *"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            error={errors.amount}
          />

          <Input
            label="Date *"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            error={errors.date}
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
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            icon={Plus}
            className="shadow-sm shadow-emerald-600/30"
          >
            Save Transaction
          </Button>
        </div>
      </form>
    </Modal>
  );
}
