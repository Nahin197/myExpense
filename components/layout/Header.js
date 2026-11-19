"use client";

import React from "react";
import { Menu, Sun, Moon, Plus, Calendar, Bell } from "lucide-react";
import Button from "@/components/ui/Button";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

export default function Header({
  onOpenSidebar,
  onOpenAddModal,
  selectedMonth,
  setSelectedMonth,
}) {
  const { theme, toggleTheme, mounted } = useTheme();
  const { user } = useAuth();

  const months = [
    { value: "2026-11", label: "November 2026" },
    { value: "2026-10", label: "October 2026" },
    { value: "2026-09", label: "September 2026" },
    { value: "2026-08", label: "August 2026" },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 py-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Left: Mobile trigger & Welcome message */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Open sidebar menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Welcome back, {user?.name || "there"} 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Here is your financial summary and activities for this period.
            </p>
          </div>
        </div>

        {/* Right: Month Selector, Theme Toggle, Add Transaction */}
        <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
          {/* Month Selector */}
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="pl-9 pr-8 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs"
            >
              {months.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer shadow-xs"
          >
            {mounted && theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Add Transaction Button */}
          <Button
            onClick={onOpenAddModal}
            icon={Plus}
            variant="primary"
            className="shadow-sm shadow-emerald-600/30 font-semibold"
          >
            Add Transaction
          </Button>
        </div>
      </div>
    </header>
  );
}
