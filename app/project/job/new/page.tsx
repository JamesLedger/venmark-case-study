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
    <main className="flex-1 flex items-start justify-center pt-20 pb-24 px-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-neutral-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-10 max-w-xl w-full"
      >
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-500 mb-2">
          New job
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-ink mb-6">
          Start an assessment
        </h1>

        <div className="mb-8">
          <PremisesSummary premises={currentPremises} />
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1.5">
              Job type
            </label>
            <select
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as JobType }))}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
            >
              {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1.5">
              Assessment date
            </label>
            <input
              type="date"
              value={form.assessment_date}
              onChange={(e) => setForm((prev) => ({ ...prev, assessment_date: e.target.value }))}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1.5">
              Assessor
            </label>
            <input
              type="text"
              value={form.assessor_name}
              onChange={(e) => setForm((prev) => ({ ...prev, assessor_name: e.target.value }))}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={!form.assessor_name.trim() || !form.assessment_date.trim()}
          className="mt-8 w-full bg-night text-white px-5 py-3 rounded-full text-sm font-semibold hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Create job
        </button>
      </form>
    </main>
  );
}
