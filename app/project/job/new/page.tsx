"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/context";
import { JobType, JOB_TYPE_LABELS } from "@/lib/types";
import PremisesSummary from "@/components/PremisesSummary";

export default function NewJobPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { premisesList, currentPremises, selectPremises, createJob } = useApp();

  const projectId = searchParams.get("projectId");

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    type: "fire" as JobType,
    assessment_date: today,
    assessor_name: "James Ledger",
  });

  useEffect(() => {
    if (projectId) {
      const exists = premisesList.some((p) => p.id === projectId);
      if (exists) {
        selectPremises(projectId);
      } else {
        router.replace("/");
      }
    } else if (!currentPremises) {
      router.replace("/");
    }
  }, [projectId, premisesList, currentPremises, selectPremises, router]);

  if (!currentPremises) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const jobId = createJob(form);
    router.push(`/project/job/overview?id=${jobId}`);
  }

  return (
    <main className="flex-1 flex items-start justify-center pt-12">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 max-w-lg w-full"
      >
        <h1 className="text-xl font-semibold text-slate-900 mb-4">
          New Job
        </h1>

        <div className="mb-6">
          <PremisesSummary premises={currentPremises} />
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Job Type
            </label>
            <select
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as JobType }))}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Assessment Date
            </label>
            <input
              type="date"
              value={form.assessment_date}
              onChange={(e) => setForm((prev) => ({ ...prev, assessment_date: e.target.value }))}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Assessor Name
            </label>
            <input
              type="text"
              value={form.assessor_name}
              onChange={(e) => setForm((prev) => ({ ...prev, assessor_name: e.target.value }))}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={!form.assessor_name.trim() || !form.assessment_date.trim()}
          className="mt-6 w-full bg-slate-800 text-white px-4 py-2.5 rounded-md text-sm font-medium hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Create Job
        </button>
      </form>
    </main>
  );
}
