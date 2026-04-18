"use client";

import Link from "next/link";
import { useJob } from "@/lib/context";

export default function LandingPage() {
  const { job } = useJob();
  const hasJob = job.premises !== null;

  return (
    <main className="flex-1 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-10 text-center max-w-md w-full">
        <h1 className="text-2xl font-semibold text-slate-900 mb-2">
          Fire Safety Report Tool
        </h1>
        <p className="text-slate-500 mb-8 text-sm">
          Create fire risk assessment reports with AI-assisted photo analysis
        </p>
        <Link
          href="/job/new"
          className="inline-block bg-slate-800 text-white px-6 py-3 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          {hasJob ? "Continue job" : "Start new job"}
        </Link>
      </div>
    </main>
  );
}
