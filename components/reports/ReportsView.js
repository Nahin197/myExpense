"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Download,
  Calendar,
  FileSpreadsheet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  PieChart as PieIcon,
  BarChart3,
  Filter,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import { useCurrency } from "@/context/CurrencyContext";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-900 p-3 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1">
        <p className="font-semibold text-slate-800 dark:text-slate-200">{label}</p>
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center gap-2" style={{ color: entry.color }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span>
              {entry.name}: {formatCurrency(entry.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function ReportsView() {
  const [selectedYear, setSelectedYear] = useState(2026);
  const { currencySymbol } = useCurrency();
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState({ categories: [], grandTotal: 0 });
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState("bar"); // "bar", "line", "pie"

  // CSV Export Filter State
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");
  const [exportType, setExportType] = useState("");
  const [isExporting, setIsExporting] = useState(false);

  // Instant SWR hydration from sessionStorage cache
  useEffect(() => {
    try {
      const cached = sessionStorage.getItem(`spendwise_report_${selectedYear}`);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.monthlyData) setMonthlyData(parsed.monthlyData);
        if (parsed.categoryData) setCategoryData(parsed.categoryData);
        setLoading(false);
      }
    } catch {}
  }, [selectedYear]);

  const fetchReports = async () => {
    if (monthlyData.length === 0) {
      setLoading(true);
    }
    try {
      const [monthRes, catRes] = await Promise.all([
        fetch(`/api/reports/monthly?year=${selectedYear}`),
        fetch(`/api/reports/category?type=EXPENSE`),
      ]);

      let mDataResult = [];
      let cDataResult = { categories: [], grandTotal: 0 };

      if (monthRes.ok) {
        const mData = await monthRes.json();
        mDataResult = mData.monthlyData || [];
        setMonthlyData(mDataResult);
      }

      if (catRes.ok) {
        const cData = await catRes.json();
        cDataResult = cData || { categories: [], grandTotal: 0 };
        setCategoryData(cDataResult);
      }

      try {
        sessionStorage.setItem(
          `spendwise_report_${selectedYear}`,
          JSON.stringify({ monthlyData: mDataResult, categoryData: cDataResult })
        );
      } catch {}
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [selectedYear]);

  // Aggregated annual figures
  const annualIncome = monthlyData.reduce((sum, m) => sum + Number(m.income || 0), 0);
  const annualExpense = monthlyData.reduce((sum, m) => sum + Number(m.expense || 0), 0);
  const annualSavings = annualIncome - annualExpense;
  const annualSavingsRate = annualIncome > 0 ? ((annualSavings / annualIncome) * 100).toFixed(1) : 0;
  const avgMonthlyExpense = annualExpense / 12;

  // Handle CSV Download
  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const params = new URLSearchParams();
      if (exportStartDate) params.append("startDate", exportStartDate);
      if (exportEndDate) params.append("endDate", exportEndDate);
      if (exportType) params.append("type", exportType);

      const url = `/api/reports/export?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `spendwise-transactions-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      alert("Failed to export CSV. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Financial Analytics & Reports
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Deep insights, historical spending trends, and downloadable CSV financial reports
          </p>
        </div>

        {/* Year Selector */}
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
            className="px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value={2026}>Year 2026</option>
            <option value={2025}>Year 2025</option>
            <option value={2024}>Year 2024</option>
          </select>
        </div>
      </div>

      {/* Annual Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Annual Income ({selectedYear})
          </span>
          <h3 className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(annualIncome)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">Total incoming deposits</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Annual Outflow ({selectedYear})
          </span>
          <h3 className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400">
            {formatCurrency(annualExpense)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Avg. {formatCurrency(avgMonthlyExpense)} / month
          </p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Net Savings ({selectedYear})
          </span>
          <h3
            className={`mt-2 text-2xl font-bold ${
              annualSavings >= 0 ? "text-indigo-600 dark:text-indigo-400" : "text-rose-600"
            }`}
          >
            {formatCurrency(annualSavings)}
          </h3>
          <p className="mt-1 text-xs text-slate-500">{annualSavingsRate}% savings rate</p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Top Expense Category
          </span>
          <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white truncate">
            {categoryData.categories?.[0]?.name || "N/A"}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {categoryData.categories?.[0]
              ? `${formatCurrency(categoryData.categories[0].totalAmount)} (${categoryData.categories[0].percentage}%)`
              : "No expense data"}
          </p>
        </Card>
      </div>

      {/* Analytics Chart Card */}
      <Card>
        <CardHeader className="flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <CardTitle>Financial Trends & Breakdown</CardTitle>
            <CardDescription>Visualize income, spending patterns, and savings trajectory</CardDescription>
          </div>

          {/* Chart View Switcher */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setChartView("bar")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                chartView === "bar"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Income vs Expense
            </button>
            <button
              onClick={() => setChartView("line")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                chartView === "line"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Savings Trajectory
            </button>
            <button
              onClick={() => setChartView("pie")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                chartView === "pie"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Category Distribution
            </button>
          </div>
        </CardHeader>

        <CardContent className="min-h-[360px] pt-4">
          {loading ? (
            <div className="h-[340px] flex flex-col items-center justify-center text-slate-400">
              <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-2" />
              <span className="text-xs">Loading analytics...</span>
            </div>
          ) : chartView === "bar" ? (
            <ResponsiveContainer width="100%" height={340}>
              <BarChart data={monthlyData} margin={{ top: 10, right: 15, left: 15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis dataKey="monthName" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis
                  width={65}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  tickFormatter={(val) => {
                    if (val >= 1000000) return `${currencySymbol}${(val / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
                    if (val >= 100000) return `${currencySymbol}${(val / 1000).toFixed(0)}k`;
                    return `${currencySymbol}${val}`;
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: "12px", fontSize: "12px" }} />
                <Bar dataKey="income" name="Income" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#F43F5E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : chartView === "line" ? (
            <ResponsiveContainer width="100%" height={340}>
              <LineChart data={monthlyData} margin={{ top: 10, right: 15, left: 15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis dataKey="monthName" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis
                  width={65}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  tickFormatter={(val) => {
                    if (val >= 1000000) return `${currencySymbol}${(val / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
                    if (val >= 100000) return `${currencySymbol}${(val / 1000).toFixed(0)}k`;
                    return `${currencySymbol}${val}`;
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: "12px", fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="savings"
                  name="Monthly Net Savings"
                  stroke="#6366F1"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-6 h-[320px]">
                {categoryData.categories.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData.categories}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={105}
                        paddingAngle={3}
                        dataKey="totalAmount"
                      >
                        {categoryData.categories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color || "#10B981"} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [formatCurrency(value), name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                    No expense data available
                  </div>
                )}
              </div>

              {/* Category Breakdown Table */}
              <div className="md:col-span-6 space-y-2 max-h-[300px] overflow-y-auto pr-2">
                {categoryData.categories.map((cat, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {cat.name}
                      </span>
                      <span className="text-slate-400 text-[11px]">
                        ({cat.transactionCount} records)
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-900 dark:text-white block">
                        {formatCurrency(cat.totalAmount)}
                      </span>
                      <span className="text-[11px] text-emerald-600 font-semibold">
                        {cat.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* CSV Export Center */}
      <Card className="p-6 border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Export Transaction Records
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xl">
              Export your authenticated transactions to a structured CSV file compatible with Excel, Google Sheets, or tax calculation software.
            </p>
          </div>

          {/* Export Filters & Button */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <input
              type="date"
              value={exportStartDate}
              onChange={(e) => setExportStartDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs focus:outline-none"
              title="Start Date"
            />
            <span className="text-slate-400 text-xs">to</span>
            <input
              type="date"
              value={exportEndDate}
              onChange={(e) => setExportEndDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs focus:outline-none"
              title="End Date"
            />

            <select
              value={exportType}
              onChange={(e) => setExportType(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs focus:outline-none cursor-pointer"
            >
              <option value="">All Records</option>
              <option value="EXPENSE">Expenses Only</option>
              <option value="INCOME">Income Only</option>
            </select>

            <Button
              onClick={handleExportCSV}
              loading={isExporting}
              icon={Download}
              variant="primary"
              className="shadow-sm shadow-emerald-600/30 font-semibold"
            >
              Export CSV
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
