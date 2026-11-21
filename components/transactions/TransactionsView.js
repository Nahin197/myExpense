"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  CreditCard,
  Building,
  Banknote,
  Smartphone,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  AlertCircle,
  Calendar,
  X,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PAYMENT_METHODS } from "@/lib/mock-data";
import EditTransactionModal from "./EditTransactionModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

const PaymentIcon = ({ method }) => {
  switch (method?.toLowerCase()) {
    case "card":
      return <CreditCard className="w-3.5 h-3.5 text-blue-500" />;
    case "bank":
      return <Building className="w-3.5 h-3.5 text-indigo-500" />;
    case "cash":
      return <Banknote className="w-3.5 h-3.5 text-emerald-500" />;
    case "bkash":
    case "nagad":
      return <Smartphone className="w-3.5 h-3.5 text-pink-500" />;
    default:
      return <CreditCard className="w-3.5 h-3.5 text-slate-400" />;
  }
};

export default function TransactionsView({
  onOpenAddModal,
  categories = [],
  initialTransactions = [],
  showToast,
  onTransactionChange,
}) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [loading, setLoading] = useState(initialTransactions.length === 0);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const [transactionToEdit, setTransactionToEdit] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, title: "" });
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Instant hydration from cache
  useEffect(() => {
    try {
      const cached = sessionStorage.getItem("spendwise_tx_cache");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.transactions) setTransactions(parsed.transactions);
        if (parsed.pagination) setPagination(parsed.pagination);
        setLoading(false);
      } else if (initialTransactions && initialTransactions.length > 0) {
        setTransactions(initialTransactions);
        setLoading(false);
      }
    } catch {}
  }, []);

  const fetchTransactions = async () => {
    if (transactions.length === 0) {
      setLoading(true);
    }
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        sortBy,
        sortOrder,
      });

      if (search) params.append("search", search);
      if (type) params.append("type", type);
      if (categoryId) params.append("categoryId", categoryId);
      if (paymentMethod) params.append("paymentMethod", paymentMethod);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);

      const res = await fetch(`/api/transactions?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
        setPagination(data.pagination || { total: 0, totalPages: 1 });
        if (page === 1 && !search && !type && !categoryId && !paymentMethod && !startDate && !endDate) {
          try {
            sessionStorage.setItem("spendwise_tx_cache", JSON.stringify({ transactions: data.transactions, pagination: data.pagination }));
          } catch {}
        }
      }
    } catch (err) {
      console.error("Failed to load transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, limit, type, categoryId, paymentMethod, startDate, endDate, sortBy, sortOrder]);

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      setPage(1);
      fetchTransactions();
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  const handleEditClick = (tx) => {
    setTransactionToEdit(tx);
    setIsEditModalOpen(true);
  };

  const handleTransactionUpdated = (updatedTx) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === updatedTx.id ? updatedTx : t))
    );
    if (showToast) {
      showToast(`Updated "${updatedTx.title}" successfully!`, "success");
    } else {
      setSuccessMessage(`Updated "${updatedTx.title}" successfully!`);
      setTimeout(() => setSuccessMessage(""), 4000);
    }
    if (onTransactionChange) onTransactionChange();
  };

  const requestDelete = (id, title) => {
    setDeleteConfirm({ isOpen: true, id, title });
  };

  const handleConfirmDelete = async () => {
    const { id, title } = deleteConfirm;
    if (!id) return;
    setDeleteConfirm({ isOpen: false, id: null, title: "" });

    // Instant optimistic update (0ms delay)
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setPagination((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
    if (showToast) {
      showToast(`Deleted transaction "${title}"`, "delete");
    } else {
      setSuccessMessage(`Deleted "${title}".`);
      setTimeout(() => setSuccessMessage(""), 4000);
    }
    if (onTransactionChange) onTransactionChange();

    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        const errMsg = data.error || "Failed to delete transaction.";
        if (showToast) {
          showToast(`Database error: ${errMsg}. Reverting...`, "error");
        } else {
          setErrorMessage(errMsg);
          setTimeout(() => setErrorMessage(""), 5000);
        }
        fetchTransactions();
      }
    } catch (err) {
      if (showToast) {
        showToast("Network error deleting transaction. Reverting...", "error");
      } else {
        setErrorMessage("Failed to delete transaction.");
      }
      fetchTransactions();
    }
  };

  const resetFilters = () => {
    setSearch("");
    setType("");
    setCategoryId("");
    setPaymentMethod("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(type) ||
    Boolean(categoryId) ||
    Boolean(paymentMethod) ||
    Boolean(startDate) ||
    Boolean(endDate);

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

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Transactions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Search, filter, view, and manage all your income and expense records
          </p>
        </div>

        <Button
          onClick={onOpenAddModal}
          icon={Plus}
          variant="primary"
          className="shadow-sm shadow-emerald-600/30 font-semibold"
        >
          Add Transaction
        </Button>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by title or note..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Type filter */}
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="">All Types (Income & Expense)</option>
            <option value="EXPENSE">Expenses Only</option>
            <option value="INCOME">Income Only</option>
          </select>

          {/* Category filter */}
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.type})
              </option>
            ))}
          </select>

          {/* Payment Method filter */}
          <select
            value={paymentMethod}
            onChange={(e) => {
              setPaymentMethod(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="">All Payment Methods</option>
            {PAYMENT_METHODS.map((method) => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range & Sort Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/60">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="text-slate-400 font-medium">Date Range:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none text-xs"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none text-xs"
            />

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="ml-2 inline-flex items-center gap-1 text-rose-500 hover:text-rose-600 font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Clear Filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Sort by:</span>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [sb, so] = e.target.value.split("-");
                setSortBy(sb);
                setSortOrder(so);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="date-desc">Date: Newest First</option>
              <option value="date-asc">Date: Oldest First</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Transactions Table Card */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider bg-slate-50/50 dark:bg-slate-800/40">
                <th className="py-3 px-6">Description</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-6 text-right">Amount</th>
                <th className="py-3 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-2" />
                      <span>Loading transactions from PostgreSQL...</span>
                    </div>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    No transactions match your search criteria.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => {
                  const isIncome = t.type === "INCOME";

                  return (
                    <tr
                      key={t.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group"
                    >
                      {/* Description */}
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              isIncome
                                ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400"
                                : "bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {isIncome ? (
                              <ArrowUpRight className="w-4 h-4" />
                            ) : (
                              <ArrowDownLeft className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                              {t.title}
                            </p>
                            {t.note && (
                              <p className="text-[11px] text-slate-400 mt-0.5 max-w-[220px] truncate">
                                {t.note}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: t.category?.color || "#10B981" }}
                          />
                          {t.category?.name || "General"}
                        </span>
                      </td>

                      {/* Payment Method */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-medium">
                          <PaymentIcon method={t.paymentMethod} />
                          {t.paymentMethod}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDate(t.date)}
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <span
                          className={`font-bold ${
                            isIncome
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-900 dark:text-slate-100"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {formatCurrency(t.amount)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-6 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleEditClick(t)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Edit transaction"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => requestDelete(t.id, t.title)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                            title="Delete transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/50 text-xs text-slate-500">
          <div>
            Showing{" "}
            <strong className="text-slate-800 dark:text-slate-200">
              {transactions.length === 0 ? 0 : (page - 1) * limit + 1}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-800 dark:text-slate-200">
              {Math.min(page * limit, pagination.total)}
            </strong>{" "}
            of{" "}
            <strong className="text-slate-800 dark:text-slate-200">
              {pagination.total}
            </strong>{" "}
            transactions
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 font-semibold text-slate-800 dark:text-slate-200">
              Page {page} of {pagination.totalPages || 1}
            </span>
            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Card>

      {/* Edit Modal */}
      <EditTransactionModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        transaction={transactionToEdit}
        categories={categories}
        onTransactionUpdated={handleTransactionUpdated}
      />

      {/* Custom Confirmation Alert Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, id: null, title: "" })}
        onConfirm={handleConfirmDelete}
        title="Delete Transaction"
        description={`Are you sure you want to delete "${deleteConfirm.title}"? This record will be permanently deleted.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
