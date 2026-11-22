"use client";

import React, { useState, useEffect } from "react";
import { Plus, Check, Target } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useCurrency } from "@/context/CurrencyContext";

export default function AddSavingsGoalModal({
  isOpen,
  onClose,
  onGoalSaved,
  onGoalError,
  goalToEdit = null,
}) {
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { currencySymbol } = useCurrency();

  useEffect(() => {
    if (goalToEdit) {
      setTitle(goalToEdit.title || "");
      setTargetAmount(goalToEdit.targetAmount?.toString() || "");
      setCurrentAmount(goalToEdit.currentAmount?.toString() || "0");
      setDeadline(
        goalToEdit.deadline
          ? new Date(goalToEdit.deadline).toISOString().split("T")[0]
          : ""
      );
      setDescription(goalToEdit.description || "");
    } else {
      setTitle("");
      setTargetAmount("");
      setCurrentAmount("0");
      setDeadline("");
      setDescription("");
    }
    setError("");
  }, [goalToEdit, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Goal title is required.");
      return;
    }

    const numTarget = parseFloat(targetAmount);
    if (isNaN(numTarget) || numTarget <= 0) {
      setError("Target amount must be a positive number greater than 0.");
      return;
    }

    const numCurrent = parseFloat(currentAmount || 0);
    if (isNaN(numCurrent) || numCurrent < 0) {
      setError("Current amount cannot be negative.");
      return;
    }

    if (!deadline) {
      setError("Please set a target completion deadline.");
      return;
    }

    const isEdit = Boolean(goalToEdit);
    const optimisticGoal = {
      id: goalToEdit ? goalToEdit.id : "temp-" + Date.now(),
      title: title.trim(),
      targetAmount: numTarget,
      currentAmount: numCurrent,
      remainingAmount: Math.max(0, numTarget - numCurrent),
      progress: numTarget > 0 ? Math.min(100, Math.round((numCurrent / numTarget) * 100)) : 0,
      isCompleted: numCurrent >= numTarget,
      deadline,
      description: description.trim() || undefined,
    };

    // Realistic 450ms feedback delay so the user feels the save action
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 450));

    onGoalSaved(optimisticGoal, isEdit);
    onClose();
    setLoading(false);

    // 2. Fire database persistence in background
    const url = goalToEdit ? `/api/savings-goals/${goalToEdit.id}` : "/api/savings-goals";
    const method = goalToEdit ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: optimisticGoal.title,
        targetAmount: numTarget,
        currentAmount: numCurrent,
        deadline,
        description: optimisticGoal.description,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to save goal to database.");
        }
        return res.json();
      })
      .catch((err) => {
        console.error("Background goal save error:", err);
        if (onGoalError) {
          onGoalError(optimisticGoal, isEdit, err.message);
        }
      });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={goalToEdit ? "Edit Savings Goal" : "Create Savings Goal"}
      description="Plan ahead for your dream purchases, emergency reserve, or vacation funds."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-600 dark:text-rose-400 font-medium">
            {error}
          </div>
        )}

        <Input
          label="Goal Title *"
          placeholder="e.g. Emergency Fund, New Laptop, Vacation Trip"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={`Target Amount (${currencySymbol}) *`}
            type="number"
            step="0.01"
            min="0.01"
            placeholder="e.g. 5000.00"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            required
          />

          <Input
            label={`Current Saved Amount (${currencySymbol})`}
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={currentAmount}
            onChange={(e) => setCurrentAmount(e.target.value)}
          />
        </div>

        <Input
          label="Target Deadline *"
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          required
        />

        <Input
          label="Description (Optional)"
          placeholder="Short note or motivation for this goal..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            icon={goalToEdit ? Check : Plus}
            className="shadow-sm shadow-emerald-600/30 font-semibold"
          >
            {goalToEdit ? "Update Goal" : "Save Goal"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
