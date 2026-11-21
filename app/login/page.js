"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Wallet,
  ArrowRight,
  AlertCircle,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Star,
  ArrowUpRight,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { theme, toggleTheme, mounted } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || "Failed to log in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* ================= LEFT COLUMN: AUTHENTICATION FORM ================= */}
      <div className="lg:col-span-5 xl:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 relative z-10">
        {/* Top Header: Brand & Theme Toggle */}
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-600/25 group-hover:scale-105 transition-transform">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight leading-none block">
                SpendWise
              </span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mt-0.5">
                Financial Tracker
              </span>
            </div>
          </Link>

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
        </div>

        {/* Form Container */}
        <div className="my-auto py-8 max-w-sm sm:max-w-md w-full mx-auto animate-in fade-in slide-in-from-bottom-3 duration-500">
          <div className="space-y-2 mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold tracking-wide uppercase">
              <Sparkles className="w-3 h-3" />
              <span>Secure Authentication</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Welcome back
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Enter your credentials to access your real-time finances
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-900/60 flex items-center gap-2.5 text-xs text-rose-700 dark:text-rose-400 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none p-1 rounded-lg transition-colors cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                icon={ArrowRight}
                className="w-full py-3 shadow-md shadow-emerald-600/30 font-semibold"
              >
                Sign In to Dashboard
              </Button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
            Don&apos;t have an account yet?{" "}
            <Link
              href="/register"
              className="font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 transition-colors inline-flex items-center gap-1"
            >
              <span>Create an account</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Security Trust Indicator */}
        <div className="pt-4 flex items-center justify-center sm:justify-start gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>256-bit SSL encrypted • Edge Route Session Protection</span>
        </div>
      </div>

      {/* ================= RIGHT COLUMN: ANIMATED COVER SHOWCASE ================= */}
      <div className="hidden lg:flex lg:col-span-7 xl:col-span-7 relative bg-[#060c18] overflow-hidden flex-col justify-between p-12 xl:p-16 border-l border-slate-800/80 text-white select-none">
        {/* Glowing Background Mesh & Animated Orbs */}
        <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-emerald-500/15 rounded-full blur-[130px] pointer-events-none animate-pulse-glow" />
        <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-teal-500/10 rounded-full blur-[140px] pointer-events-none animate-pulse-glow [animation-delay:4s]" />
        
        {/* Subtle Tech Dot Matrix Grid Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:28px_28px] opacity-15 pointer-events-none" />

        {/* Top Feature Pill */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-semibold backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>SpendWise 2.0 • Real-time Financial Engine</span>
          </div>

          <div className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Bank-grade security</span>
          </div>
        </div>

        {/* Center Animated Interactive Showcase Cards */}
        <div className="relative z-10 my-auto py-10 max-w-lg mx-auto w-full">
          {/* Floating Badge 1: Net Savings Alert (Top Right) */}
          <div className="absolute -top-6 -right-6 z-20 animate-float-slow">
            <div className="bg-slate-900/90 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-3.5 shadow-2xl shadow-emerald-950/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  Monthly Surplus
                </p>
                <p className="text-xs font-extrabold text-white">+$3,850.00 Saved</p>
              </div>
            </div>
          </div>

          {/* Floating Badge 2: Budget Safeguard (Bottom Left) */}
          <div className="absolute -bottom-8 -left-6 z-20 animate-float-delayed">
            <div className="bg-slate-900/90 backdrop-blur-xl border border-teal-500/30 rounded-2xl p-3.5 shadow-2xl shadow-teal-950/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                  Budget Safeguard
                </p>
                <p className="text-xs font-extrabold text-white">100% Within Safe Limits</p>
              </div>
            </div>
          </div>

          {/* Main Glassmorphic Dashboard Card */}
          <div className="relative bg-slate-900/70 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-emerald-950/60 hover:border-emerald-500/40 transition-all duration-300">
            {/* Card Header */}
            <div className="flex items-center justify-between pb-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/30">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    Total Net Wealth
                  </h3>
                  <p className="text-[11px] text-slate-400">All accounts synchronized</p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Feed</span>
              </div>
            </div>

            {/* Stat Row */}
            <div className="py-5">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  $28,450.00
                </span>
                <span className="inline-flex items-center text-xs font-bold text-emerald-400">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  +18.4%
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Net gain from previous month across income & investments
              </p>
            </div>

            {/* Mini Visualizer Comparison Bars */}
            <div className="py-4 px-4 rounded-2xl bg-white/5 border border-white/5">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3 font-semibold">
                <span>Monthly Cashflow Comparison</span>
                <span className="text-emerald-400 font-bold">6 Months Growth</span>
              </div>
              <div className="grid grid-cols-6 gap-3 items-end h-20 pt-2">
                {[
                  { month: "Jun", inc: 65, exp: 40 },
                  { month: "Jul", inc: 70, exp: 45 },
                  { month: "Aug", inc: 60, exp: 35 },
                  { month: "Sep", inc: 85, exp: 50 },
                  { month: "Oct", inc: 80, exp: 45 },
                  { month: "Nov", inc: 95, exp: 52 },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                    <div className="flex items-end gap-1 w-full justify-center h-14">
                      {/* Income Bar */}
                      <div
                        style={{ height: `${item.inc}%` }}
                        className="w-2.5 rounded-t-sm bg-emerald-500 group-hover:bg-emerald-400 transition-all duration-300"
                        title={`Income: ${item.inc}%`}
                      />
                      {/* Expense Bar */}
                      <div
                        style={{ height: `${item.exp}%` }}
                        className="w-2.5 rounded-t-sm bg-rose-500/80 group-hover:bg-rose-400 transition-all duration-300"
                        title={`Expense: ${item.exp}%`}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold">{item.month}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Metrics Pill */}
            <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-400 text-[11px]">Monthly Savings</p>
                <p className="text-sm font-bold text-emerald-400">+$4,200.00 (68.2%)</p>
              </div>
              <div>
                <p className="text-slate-400 text-[11px]">Database Latency</p>
                <p className="text-sm font-bold text-white flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Sub-millisecond</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Social Proof & Testimonial */}
        <div className="relative z-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-300 italic font-medium">
              &ldquo;SpendWise gave me total control over my wealth within minutes.&rdquo;
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-7 h-7 rounded-full bg-emerald-600 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold">
                JD
              </div>
              <div className="w-7 h-7 rounded-full bg-teal-600 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold">
                AK
              </div>
              <div className="w-7 h-7 rounded-full bg-indigo-600 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold">
                NR
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-semibold">
              10,000+ conscious savers
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
