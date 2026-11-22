"use client";

import React, { useState } from "react";
import { PiggyBank, Plus, ArrowUpRight } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { formatCurrency } from "@/lib/utils";
import { useCurrency } from "@/context/CurrencyContext";

export default function DepositSavingsModal({
  isOpen,
  onClose,
  goal,
  onDepositSuccess,
  onDepositError,
}) {
  const [depositAmount, setDepositAmount] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { currencySymbol } = useCurrency();

  if (!goal) return null;

  const current = Number(goal.currentAmount || 0);
  const target = Number(goal.targetAmount || 0);
  const added = parseFloat(depositAmount || 0);
  const projectedTotal = isNaN(added) ? current : current + added;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isNaN(added) || added <= 0) {
      setError("Deposit amount must be a positive number.");
      return;
    }

    const updatedGoal = {
      ...goal,
      currentAmount: projectedTotal,
      remainingAmount: Math.max(0, target - projectedTotal),
      progress: target > 0 ? Math.min(100, Math.round((projectedTotal / target) * 100)) : 0,
      isCompleted: projectedTotal >= target,
    };

    // Realistic 450ms feedback delay
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 450));

    onDepositSuccess(updatedGoal);
    setDepositAmount("");
    onClose();
    setLoading(false);

    // Fire database persistence in background
    fetch(`/api/savings-goals/${goal.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentAmount: projectedTotal,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to record deposit in database.");
        }
        return res.json();
      })
      .catch((err) => {
        console.error("Background deposit save error:", err);
        if (onDepositError) {
          onDepositError(goal, err.message);
        }
      });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Add Savings: ${goal.title}`}
      description="Record a new contribution towards this savings goal"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-600 dark:text-rose-400 font-medium">
            {error}
          </div>
        )}

        {/* Current status display */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-400 block">Current Balance</span>
            <span className="text-base font-bold text-slate-800 dark:text-slate-100">
              {formatCurrency(current)}
            </span>
          </div>
          <div className="text-right">
            <span className="text-slate-400 block">Target Goal</span>
            <span className="text-base font-bold text-slate-800 dark:text-slate-100">
              {formatCurrency(target)}
            </span>
          </div>
        </div>

        <Input
          label={`Deposit Amount (${currencySymbol}) *`}
          type="number"
          step="0.01"
          min="0.01"
          placeholder="e.g. 150.00"
          value={depositAmount}
          onChange={(e) => setDepositAmount(e.target.value)}
          required
        />

        {/* Projected balance preview */}
        {added > 0 && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60 text-xs flex items-center justify-between text-emerald-800 dark:text-emerald-300 font-medium">
            <span>Projected New Balance:</span>
            <span className="font-bold text-sm">{formatCurrency(projectedTotal)}</span>
          </div>
        )}

        <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            icon={ArrowUpRight}
            className="shadow-sm shadow-emerald-600/30 font-semibold"
          >
            Confirm Deposit
          </Button>
        </div>
      </form>
    </Modal>
  );
}
