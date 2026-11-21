"use client";

import React, { useState, useEffect } from "react";
import { Plus, X, Palette, Tag } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";

const PRESET_COLORS = [
  "#10B981", // Emerald
  "#06B6D4", // Cyan
  "#3B82F6", // Blue
  "#6366F1", // Indigo
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#F43F5E", // Rose
  "#EF4444", // Red
  "#F97316", // Orange
  "#F59E0B", // Amber
  "#EAB308", // Yellow
  "#84CC16", // Lime
  "#14B8A6", // Teal
  "#64748B", // Slate
];

const AVAILABLE_ICONS = [
  "Tag", "Utensils", "Car", "ShoppingBag", "Briefcase", "Laptop",
  "Home", "Zap", "HeartPulse", "Film", "Wifi", "Coffee",
  "Plane", "Gift", "TrendingUp", "GraduationCap", "DollarSign", "PiggyBank"
];

export default function AddCategoryModal({
  isOpen,
  onClose,
  onCategorySaved,
  categoryToEdit = null,
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState("EXPENSE");
  const [color, setColor] = useState("#10B981");
  const [icon, setIcon] = useState("Tag");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name || "");
      setType(categoryToEdit.type || "EXPENSE");
      setColor(categoryToEdit.color || "#10B981");
      setIcon(categoryToEdit.icon || "Tag");
    } else {
      setName("");
      setType("EXPENSE");
      setColor("#10B981");
      setIcon("Tag");
    }
    setError("");
  }, [categoryToEdit, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    const isEdit = Boolean(categoryToEdit);
    const optimisticCat = {
      id: categoryToEdit ? categoryToEdit.id : "temp-" + Date.now(),
      name: name.trim(),
      type,
      color,
      icon,
      isCustom: true,
    };

    // Realistic 450ms feedback delay
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 450));

    onCategorySaved(optimisticCat, isEdit);
    onClose();
    setLoading(false);

    // 2. Fire database persistence in background
    const url = categoryToEdit
      ? `/api/categories/${categoryToEdit.id}`
      : "/api/categories";
    const method = categoryToEdit ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: optimisticCat.name,
        type,
        color,
        icon,
      }),
    }).catch((err) => {
      console.error("Background category save error:", err);
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={categoryToEdit ? "Edit Custom Category" : "Add Custom Category"}
      description="Create a custom category to organize your income and expense transactions."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-600 dark:text-rose-400 font-medium">
            {error}
          </div>
        )}

        {/* Category Type toggle (disabled if editing existing category) */}
        {!categoryToEdit && (
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
            <button
              type="button"
              onClick={() => setType("EXPENSE")}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                type === "EXPENSE"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Expense Category
            </button>
            <button
              type="button"
              onClick={() => setType("INCOME")}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                type === "INCOME"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              Income Category
            </button>
          </div>
        )}

        <Input
          label="Category Name *"
          placeholder="e.g. Subscriptions, Side Hustle, Pet Care"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        {/* Icon selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Select Icon
          </label>
          <div className="grid grid-cols-6 gap-2 max-h-32 overflow-y-auto p-2 border border-slate-200 dark:border-slate-800 rounded-xl">
            {AVAILABLE_ICONS.map((ic) => (
              <button
                key={ic}
                type="button"
                onClick={() => setIcon(ic)}
                className={`p-2 rounded-lg text-xs font-medium flex items-center justify-center transition-all ${
                  icon === ic
                    ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold shadow-xs"
                    : "bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:bg-slate-100"
                }`}
                title={ic}
              >
                {ic.substring(0, 4)}
              </button>
            ))}
          </div>
        </div>

        {/* Color Palette Picker */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Color Accent
          </label>
          <div className="flex flex-wrap gap-2.5 items-center">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                  color.toLowerCase() === c.toLowerCase()
                    ? "scale-115 ring-2 ring-offset-2 ring-emerald-500"
                    : "hover:scale-105"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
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
            icon={Plus}
            className="shadow-sm shadow-emerald-600/30"
          >
            {categoryToEdit ? "Update Category" : "Save Category"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
