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
  PiggyBank,
  Check,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const { theme, toggleTheme, mounted } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await register(name.trim(), email, password, confirmPassword);
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* ================= LEFT COLUMN: REGISTRATION FORM ================= */}
      <div className="lg:col-span-5 xl:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 relative z-10">
        {/* Top Header */}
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
              <span>Get Started Free</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Create an account
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Start your journey to complete financial peace of mind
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
              label="Full Name"
              type="text"
              placeholder="e.g. Alex Morgan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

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
              label="Password (min. 6 characters)"
              type={showPassword ? "text" : "password"}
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

            <Input
              label="Confirm Password"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none p-1 rounded-lg transition-colors cursor-pointer"
                  title={showConfirmPassword ? "Hide password" : "Show password"}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  {showConfirmPassword ? (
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
                Create Account
              </Button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 transition-colors inline-flex items-center gap-1"
            >
              <span>Sign In instead</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Security Indicator */}
        <div className="pt-4 flex items-center justify-center sm:justify-start gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>No credit card required • Free forever account</span>
        </div>
      </div>

      {/* ================= RIGHT COLUMN: ANIMATED COVER SHOWCASE ================= */}
      <div className="hidden lg:flex lg:col-span-7 xl:col-span-7 relative bg-[#060c18] overflow-hidden flex-col justify-between p-12 xl:p-16 border-l border-slate-800/80 text-white select-none">
        {/* Ambient Glowing Orbs */}
        <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-emerald-500/15 rounded-full blur-[130px] pointer-events-none animate-pulse-glow" />
        <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-teal-500/10 rounded-full blur-[140px] pointer-events-none animate-pulse-glow [animation-delay:4s]" />
        
        {/* Dot Matrix Texture Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:28px_28px] opacity-15 pointer-events-none" />

        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-semibold backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>SpendWise 2.0 • Personal Finance Platform</span>
          </div>

          <div className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Encrypted cloud sync</span>
          </div>
        </div>

        {/* Centerpiece Showcase */}
        <div className="relative z-10 my-auto py-10 max-w-lg mx-auto w-full">
          {/* Floating Badge 1 (Top Right) */}
          <div className="absolute -top-6 -right-6 z-20 animate-float-slow">
            <div className="bg-slate-900/90 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-3.5 shadow-2xl shadow-emerald-950/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <PiggyBank className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  Automated Savings Goal
                </p>
                <p className="text-xs font-extrabold text-white">Emergency Fund: 92% Done</p>
              </div>
            </div>
          </div>

          {/* Floating Badge 2 (Bottom Left) */}
          <div className="absolute -bottom-8 -left-6 z-20 animate-float-delayed">
            <div className="bg-slate-900/90 backdrop-blur-xl border border-teal-500/30 rounded-2xl p-3.5 shadow-2xl shadow-teal-950/50 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                  Zero Latency
                </p>
                <p className="text-xs font-extrabold text-white">Instant 0ms Updates</p>
              </div>
            </div>
          </div>

          {/* Feature List Glass Card */}
          <div className="relative bg-slate-900/70 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-emerald-950/60 hover:border-emerald-500/40 transition-all duration-300">
            <h3 className="text-base font-bold text-white mb-2 tracking-tight">
              Everything you need to master your money
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Join thousands of conscious spenders taking control of their financial future.
            </p>

            <div className="space-y-4">
              {[
                { title: "Real-time Income & Expense Tracking", desc: "Categorize, filter, and search with instant 0ms feedback" },
                { title: "Intelligent Budget Safeguards", desc: "Visual thresholds prevent overspending before it happens" },
                { title: "Automated Savings Goals", desc: "Track progress towards milestones with deposits and targets" },
                { title: "Deep Analytical Reports", desc: "Interactive charts revealing trends and category breakdowns" },
              ].map((f, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-emerald-500/30 transition-all">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white leading-tight">{f.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Testimonial */}
        <div className="relative z-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-300 italic font-medium">
              &ldquo;The best personal finance app I have used in years.&rdquo;
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>100% Privacy First</span>
          </div>
        </div>
      </div>
    </div>
  );
}
