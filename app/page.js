import { Suspense } from "react";
import DashboardClient from "@/components/dashboard/DashboardClient";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-slate-500">Loading SpendWise...</p>
          </div>
        </div>
      }
    >
      <DashboardClient />
    </Suspense>
  );
}
