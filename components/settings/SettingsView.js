"use client";

import React from "react";
import { User, Shield, Database, DollarSign, Moon, Sun, LogOut, CheckCircle2, Coins, Globe } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useCurrency } from "@/context/CurrencyContext";
import { formatDate } from "@/lib/utils";

export default function SettingsView({ showToast }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, mounted } = useTheme();
  const { currency, currencyDetails, currencies, setCurrency } = useCurrency();

  const handleSelectCurrency = (code) => {
    setCurrency(code);
    const details = currencies.find((c) => c.code === code);
    if (showToast) {
      showToast(`Currency updated to ${details?.name} (${details?.symbol})!`, "success");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Account & Preferences
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Manage your personal profile, database status, and application preferences
        </p>
      </div>

      {/* User Profile Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>Personal Profile</CardTitle>
              <CardDescription>Your authenticated account identity</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 block mb-1">Full Name</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {user?.name || "N/A"}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 block mb-1">Email Address</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {user?.email || "N/A"}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 block mb-1">Account Created</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {user?.createdAt ? formatDate(user.createdAt) : "Active Account"}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 block mb-1">Security Status</span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Password Hashed (bcrypt 12)
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Currency & Regional Preference Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>Currency & Regional Settings</CardTitle>
              <CardDescription>
                Choose your country's currency icon (৳, $, €, £, ₹, etc.) for all financial charts, transactions, and budgets
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Active Currency Display with Live Preview */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{currencyDetails.flag}</span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {currencyDetails.name} ({currencyDetails.code})
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-extrabold text-xs">
                    {currencyDetails.symbol}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  Country: {currencyDetails.country}
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Live Preview</span>
              <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                {currencyDetails.symbol}4,000.00
              </span>
            </div>
          </div>

          {/* Quick Select Popular Currencies */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Popular Currencies:
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { code: "BDT", label: "🇧🇩 BDT (৳)" },
                { code: "USD", label: "🇺🇸 USD ($)" },
                { code: "EUR", label: "🇪🇺 EUR (€)" },
                { code: "GBP", label: "🇬🇧 GBP (£)" },
                { code: "INR", label: "🇮🇳 INR (₹)" },
                { code: "SAR", label: "🇸🇦 SAR (﷼)" },
                { code: "AED", label: "🇦🇪 AED (د.إ)" },
                { code: "CAD", label: "🇨🇦 CAD (CA$)" },
                { code: "AUD", label: "🇦🇺 AUD (AU$)" },
                { code: "JPY", label: "🇯🇵 JPY (¥)" },
                { code: "MYR", label: "🇲🇾 MYR (RM)" },
                { code: "SGD", label: "🇸🇬 SGD (S$)" },
              ].map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleSelectCurrency(c.code)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    currency === c.code
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Full Country & Currency Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select From All World Countries & Currencies:
            </label>
            <select
              value={currency}
              onChange={(e) => handleSelectCurrency(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.country} — {c.name} ({c.symbol} {c.code})
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Database & Infrastructure Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>Database Infrastructure</CardTitle>
              <CardDescription>Cloud persistence details</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-100 block">
                PostgreSQL Cloud Host
              </span>
              <span className="text-slate-400">Neon Serverless PostgreSQL (Singapore Region)</span>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-semibold text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Connected
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-100 block">
                ORM Framework
              </span>
              <span className="text-slate-400">Prisma ORM 6.19 with Decimal(12,2) Precision</span>
            </div>
            <span className="text-slate-500 font-mono text-[11px]">Active</span>
          </div>
        </CardContent>
      </Card>

      {/* Appearance & Actions */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>Session & Preferences</CardTitle>
              <CardDescription>Theme styling and active session management</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                Interface Theme
              </span>
              <span className="text-[11px] text-slate-400">
                Current mode: {mounted ? theme.toUpperCase() : "SYSTEM"}
              </span>
            </div>
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              {mounted && theme === "dark" ? <Sun className="w-4 h-4 mr-1 text-amber-400" /> : <Moon className="w-4 h-4 mr-1 text-slate-600" />}
              Switch to {theme === "dark" ? "Light" : "Dark"}
            </Button>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/40">
            <div>
              <span className="text-xs font-bold text-rose-700 dark:text-rose-400 block">
                Sign Out
              </span>
              <span className="text-[11px] text-slate-400">
                Terminates your secure HTTP-only session cookie
              </span>
            </div>
            <Button variant="danger" size="sm" onClick={logout} icon={LogOut}>
              Logout
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
