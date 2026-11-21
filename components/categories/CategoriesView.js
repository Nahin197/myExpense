"use client";

import React, { useState, useEffect } from "react";
import { Plus, Tag, Edit2, Trash2, ShieldCheck, Sparkles, AlertCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import AddCategoryModal from "./AddCategoryModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function CategoriesView({ initialCategories = [], onCategoryChange, showToast }) {
  const [categories, setCategories] = useState(initialCategories);
  const [loading, setLoading] = useState(initialCategories.length === 0);
  const [filterType, setFilterType] = useState("ALL"); // ALL, EXPENSE, INCOME, CUSTOM
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, name: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchCategories = async () => {
    if (categories.length === 0) {
      setLoading(true);
    }
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error("Failed to load categories:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenAdd = () => {
    setCategoryToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setCategoryToEdit(cat);
    setIsModalOpen(true);
  };

  const handleCategorySaved = (savedCat, isEdit) => {
    if (isEdit) {
      setCategories((prev) =>
        prev.map((c) => (c.id === savedCat.id ? savedCat : c))
      );
      if (showToast) {
        showToast(`Updated category "${savedCat.name}" successfully!`, "success");
      } else {
        setSuccessMessage(`Updated category "${savedCat.name}" successfully!`);
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    } else {
      setCategories((prev) => [...prev, savedCat]);
      if (showToast) {
        showToast(`Added custom category "${savedCat.name}"!`, "success");
      } else {
        setSuccessMessage(`Added custom category "${savedCat.name}"!`);
        setTimeout(() => setSuccessMessage(""), 4000);
      }
    }
    if (onCategoryChange) onCategoryChange();
  };

  const requestDelete = (id, name) => {
    setDeleteConfirm({ isOpen: true, id, name });
  };

  const handleConfirmDelete = async () => {
    const { id, name } = deleteConfirm;
    if (!id) return;
    setDeleteConfirm({ isOpen: false, id: null, name: "" });

    setErrorMessage("");
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete category.");
      }

      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (showToast) {
        showToast(`Deleted category "${name}"`, "delete");
      } else {
        setSuccessMessage(`Category "${name}" removed.`);
        setTimeout(() => setSuccessMessage(""), 4000);
      }
      if (onCategoryChange) onCategoryChange();
    } catch (err) {
      const msg = err.message || "Failed to delete category.";
      if (showToast) {
        showToast(msg, "error");
      } else {
        setErrorMessage(msg);
        setTimeout(() => setErrorMessage(""), 6000);
      }
    }
  };

  const filteredCategories = categories.filter((c) => {
    if (filterType === "EXPENSE") return c.type === "EXPENSE";
    if (filterType === "INCOME") return c.type === "INCOME";
    if (filterType === "CUSTOM") return Boolean(c.userId);
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Messages */}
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
            Category Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            View system defaults and manage custom income & expense categories
          </p>
        </div>

        <Button
          onClick={handleOpenAdd}
          icon={Plus}
          variant="primary"
          className="shadow-sm shadow-emerald-600/30 font-semibold"
        >
          Add Custom Category
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { key: "ALL", label: `All (${categories.length})` },
          { key: "EXPENSE", label: `Expenses (${categories.filter((c) => c.type === "EXPENSE").length})` },
          { key: "INCOME", label: `Income (${categories.filter((c) => c.type === "INCOME").length})` },
          { key: "CUSTOM", label: `My Custom (${categories.filter((c) => Boolean(c.userId)).length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterType(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              filterType === tab.key
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center text-slate-400">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-xs font-medium">Loading categories from database...</p>
        </div>
      ) : filteredCategories.length === 0 ? (
        <Card className="p-12 text-center text-slate-400 text-sm">
          No categories found under the selected filter.
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredCategories.map((cat) => {
            const isCustom = Boolean(cat.userId);
            const isIncome = cat.type === "INCOME";

            return (
              <Card
                key={cat.id}
                className="p-5 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-xs font-bold text-xs"
                      style={{ backgroundColor: cat.color || "#10B981" }}
                    >
                      <Tag className="w-5 h-5" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant={isIncome ? "success" : "danger"}
                        size="sm"
                      >
                        {cat.type}
                      </Badge>
                      {isCustom ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 border border-purple-200/50">
                          Custom
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                          Default
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                    {cat.name}
                  </h3>
                </div>

                {/* Footer / Custom Category actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{cat.color}</span>
                  </div>

                  {isCustom && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(cat)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Edit category"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => requestDelete(cat.id, cat.name)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <AddCategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCategorySaved={handleCategorySaved}
        categoryToEdit={categoryToEdit}
      />

      {/* Custom Confirmation Alert Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, id: null, name: "" })}
        onConfirm={handleConfirmDelete}
        title="Delete Category"
        description={`Are you sure you want to delete the category "${deleteConfirm.name}"? Transactions in this category may be affected.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
