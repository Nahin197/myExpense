"use client";

import React, { useState, useEffect } from "react";
import {
  Target,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Sparkles,
  AlertCircle,
  PiggyBank,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/utils";
import AddSavingsGoalModal from "./AddSavingsGoalModal";
import DepositSavingsModal from "./DepositSavingsModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function SavingsView({ initialGoals = [], onGoalChange, showToast }) {
  const [goals, setGoals] = useState(initialGoals);
  const [loading, setLoading] = useState(initialGoals.length === 0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [goalToEdit, setGoalToEdit] = useState(null);
  const [goalToDeposit, setGoalToDeposit] = useState(null);
  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, id: null, title: "" });
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const fetchGoals = async () => {
    if (goals.length === 0) {
      setLoading(true);
    }
    try {
      const res = await fetch("/api/savings-goals");
      if (res.ok) {
        const data = await res.json();
        setGoals(data.goals || []);
      }
    } catch (err) {
      console.error("Failed to load savings goals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleOpenAdd = () => {
    setGoalToEdit(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (goal) => {
    setGoalToEdit(goal);
    setIsAddModalOpen(true);
  };

  const handleOpenDeposit = (goal) => {
    setGoalToDeposit(goal);
    setIsDepositModalOpen(true);
  };

  const handleGoalSaved = (savedGoal, isEdit) => {
    if (isEdit) {
      setGoals((prev) => prev.map((g) => (g.id === savedGoal.id ? savedGoal : g)));
    } else {
      setGoals((prev) => [savedGoal, ...prev]);
    }
    if (onGoalChange) onGoalChange();
    const msg = isEdit
      ? `Updated savings goal "${savedGoal.title}"!`
      : `Created new savings goal "${savedGoal.title}"!`;
    if (showToast) {
      showToast(msg, "success");
    } else {
      setSuccessMessage(msg);
      setTimeout(() => setSuccessMessage(""), 4000);
    }
    setTimeout(fetchGoals, 1500);
  };

  const handleDepositSuccess = (updatedGoal) => {
    setGoals((prev) => prev.map((g) => (g.id === updatedGoal.id ? updatedGoal : g)));
    if (onGoalChange) onGoalChange();
    const msg = `Added contribution to "${updatedGoal.title}"!`;
    if (showToast) {
      showToast(msg, "success");
    } else {
      setSuccessMessage(msg);
      setTimeout(() => setSuccessMessage(""), 4000);
    }
    setTimeout(fetchGoals, 1500);
  };

  const handleGoalError = (optimisticGoal, isEdit, errorMsg) => {
    if (!isEdit) {
      setGoals((prev) => prev.filter((g) => g.id !== optimisticGoal.id));
    }
    const msg = `⚠️ Database error: ${errorMsg}. Goal changes were safely rolled back.`;
    if (showToast) {
      showToast(msg, "error");
    } else {
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(""), 6000);
    }
    fetchGoals();
  };

  const handleDepositError = (originalGoal, errorMsg) => {
    setGoals((prev) => prev.map((g) => (g.id === originalGoal.id ? originalGoal : g)));
    const msg = `⚠️ Database error: ${errorMsg}. Contribution was safely rolled back.`;
    if (showToast) {
      showToast(msg, "error");
    } else {
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(""), 6000);
    }
    fetchGoals();
  };

  const requestDelete = (id, title) => {
    setDeleteConfirm({ isOpen: true, id, title });
  };

  const handleConfirmDelete = async () => {
    const { id, title } = deleteConfirm;
    if (!id) return;
    setDeleteConfirm({ isOpen: false, id: null, title: "" });

    // Instant optimistic removal from UI (0ms)
    setGoals((prev) => prev.filter((g) => g.id !== id));
    if (onGoalChange) onGoalChange();
    if (showToast) {
      showToast(`Deleted savings goal "${title}"`, "delete");
    } else {
      setSuccessMessage(`Deleted goal "${title}".`);
      setTimeout(() => setSuccessMessage(""), 4000);
    }

    try {
      const res = await fetch(`/api/savings-goals/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        const err = data.error || "Failed to delete goal.";
        if (showToast) {
          showToast(`Database error: ${err}. Reverting...`, "error");
        } else {
          setErrorMessage(err);
          setTimeout(() => setErrorMessage(""), 5000);
        }
        fetchGoals();
      }
    } catch (err) {
      if (showToast) {
        showToast("Network error deleting goal. Reverting...", "error");
      } else {
        setErrorMessage("Failed to delete goal.");
      }
      fetchGoals();
    }
  };

  // Metrics
  const totalTarget = goals.reduce((sum, g) => sum + Number(g.targetAmount || 0), 0);
  const totalSaved = goals.reduce((sum, g) => sum + Number(g.currentAmount || 0), 0);
  const completedCount = goals.filter((g) => g.isCompleted || Number(g.currentAmount) >= Number(g.targetAmount)).length;
  const overallProgress = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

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
            Savings Goals
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Set ambitious targets, track deposits, and achieve financial milestones
          </p>
        </div>

        <Button
          onClick={handleOpenAdd}
          icon={Plus}
          variant="primary"
          className="shadow-sm shadow-emerald-600/30 font-semibold"
        >
          Create Savings Goal
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Target
          </span>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(totalTarget)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Across {goals.length} active goals</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Saved
          </span>
          <h3 className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalSaved)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Cumulative contributions</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Overall Progress
          </span>
          <h3 className="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {overallProgress}%
          </h3>
          <p className="mt-1 text-xs text-slate-500">Average completion rate</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Completed Goals
          </span>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {completedCount}
            </span>
            <span className="text-xs text-slate-400">of {goals.length} achieved</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Target milestones reached</p>
        </Card>
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center text-slate-400">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-xs font-medium">Loading savings goals...</p>
        </div>
      ) : goals.length === 0 ? (
        <Card className="p-12 text-center text-slate-400 space-y-3">
          <Target className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No savings goals established yet.
          </p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Set savings targets for vacations, electronics, or an emergency reserve to stay motivated.
          </p>
          <Button onClick={handleOpenAdd} icon={Plus} size="sm">
            Create First Goal
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {goals.map((goal) => {
            const target = Number(goal.targetAmount);
            const current = Number(goal.currentAmount);
            const remaining = Math.max(0, target - current);
            const percentage = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
            const isCompleted = current >= target;

            return (
              <Card
                key={goal.id}
                className="p-5 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                        <Target className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                          {goal.title}
                        </h4>
                        {goal.description && (
                          <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                            {goal.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {isCompleted ? (
                      <Badge variant="success" size="sm">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Completed
                      </Badge>
                    ) : (
                      <Badge variant="purple" size="sm">
                        {percentage}%
                      </Badge>
                    )}
                  </div>

                  {/* Amount Progress */}
                  <div className="mt-5 flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(current)}
                      </span>
                      <span className="text-xs text-slate-400 ml-1.5">
                        of {formatCurrency(target)}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-2.5 w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-emerald-500 to-teal-400"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  {/* Details & Deadline */}
                  <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {isCompleted ? (
                        <span className="text-emerald-600 font-semibold">Target Reached! 🎉</span>
                      ) : (
                        <span>
                          Remaining: <strong className="text-slate-700 dark:text-slate-200">{formatCurrency(remaining)}</strong>
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      Due {formatDate(goal.deadline)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => handleOpenDeposit(goal)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Deposit
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(goal)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Edit goal"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => requestDelete(goal.id, goal.title)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                      title="Delete goal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Goal Modal */}
      <AddSavingsGoalModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onGoalSaved={handleGoalSaved}
        onGoalError={handleGoalError}
        goalToEdit={goalToEdit}
      />

      {/* Deposit Modal */}
      <DepositSavingsModal
        isOpen={isDepositModalOpen}
        onClose={() => setIsDepositModalOpen(false)}
        goal={goalToDeposit}
        onDepositSuccess={handleDepositSuccess}
        onDepositError={handleDepositError}
      />

      {/* Custom Confirmation Alert Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, id: null, title: "" })}
        onConfirm={handleConfirmDelete}
        title="Delete Savings Goal"
        description={`Are you sure you want to delete the goal "${deleteConfirm.title}"? This cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
