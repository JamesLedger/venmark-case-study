"use client";

import { useState } from "react";
import { ActionTaken, Finding, Job, Measure, Premises } from "@/lib/types";
import { riskLabel } from "@/lib/risk";

function labelFromOverall(overall: number): string {
  const l = riskLabel(overall);
  if (l === "L") return "Low";
  if (l === "M") return "Medium";
  return "High";
}

export default function SummarySection({
  job,
  premises,
  findings,
  measures,
  actions,
  summary,
  onChange,
}: {
  job: Job;
  premises: Premises;
  findings: Finding[];
  measures: Measure[];
  actions: ActionTaken[];
  summary: string;
  onChange: (summary: string) => void;
}) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    if (generating) return;
    setGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          premises: {
            name: premises.name,
            address: premises.address,
            use: premises.use,
            responsible_person: premises.responsible_person,
            property_description: premises.details.property_description,
          },
          assessment_date: job.assessment_date,
          assessor_name: job.assessor_name,
          job_type: job.type,
          measures: measures.map((m) => ({
            ref: m.ref,
            description: m.description,
          })),
          findings: findings.map((f) => ({
            id: f.id,
            category: f.category,
            location: f.location,
            hazard_description: f.hazard_description,
            current_risk_label: labelFromOverall(f.current_risk.overall),
            recommendations: f.recommendations,
          })),
          actions: actions.map((a) => ({
            ref: a.finding_ref,
            action: a.action,
          })),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to generate summary");
      }

      const data = (await res.json()) as { summary: string };
      onChange(data.summary);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    } finally {
      setGenerating(false);
    }
  }

  const empty = summary.trim() === "";

  return (
    <div>
      <div className="flex items-end justify-between mb-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-500 mb-1.5">
            Narrative summary
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Findings overview
          </h2>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="bg-night text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
        >
          {generating ? (
            <>
              <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              Generating
            </>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 3v4" />
                <path d="M19 17v4" />
                <path d="M3 5h4" />
                <path d="M17 19h4" />
                <path d="M12 2v4" />
                <path d="M12 18v4" />
                <path d="m4.93 4.93 2.83 2.83" />
                <path d="m16.24 16.24 2.83 2.83" />
              </svg>
              {empty ? "Generate with AI" : "Regenerate"}
            </>
          )}
        </button>
      </div>

      <div className="bg-white border border-neutral-200/80 rounded-2xl p-5">
        <textarea
          rows={10}
          value={summary}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Click ‘Generate with AI’ to draft a narrative summary from the premises details, measures, hazards, and follow-up actions. You can edit it afterwards."
          className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm leading-relaxed focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
        />
        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
      </div>
    </div>
  );
}
