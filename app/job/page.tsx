"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import {
  Finding,
  JOB_TYPE_LABELS,
  WORKFLOW_STATUS_LABELS,
  WORKFLOW_STATUS_COLORS,
  WorkflowStatus,
} from "@/lib/types";
import DetailsForm from "@/components/DetailsForm";
import MeasuresSection from "@/components/MeasuresSection";
import HazardsSection from "@/components/HazardsSection";

export default function JobPage() {
  const router = useRouter();
  const {
    currentPremises,
    currentJob,
    addFinding,
    deleteFinding,
    setWorkflowStatus,
    updateJobDetails,
    addMeasure,
    updateMeasure,
    addMeasurePhoto,
    removeMeasurePhoto,
    deleteMeasure,
  } = useApp();

  useEffect(() => {
    if (!currentPremises || !currentJob) {
      router.replace("/");
    }
  }, [currentPremises, currentJob, router]);

  if (!currentPremises || !currentJob) return null;

  const photoFindings = currentJob.photos.flatMap(
    (p) => p.analysis?.findings ?? []
  );
  const allFindings = [...currentJob.findings, ...photoFindings];

  return (
    <main className="w-full max-w-7xl mx-auto px-8 py-8">
      {/* Job header */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden mb-8">
        <div className="px-6 py-5">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-lg font-semibold text-slate-900">
                {JOB_TYPE_LABELS[currentJob.type]} Assessment
              </h1>
              <div className="flex items-center gap-3 mt-1.5 text-sm text-slate-500">
                <span className="tabular-nums">{currentJob.assessment_date}</span>
                <span className="text-slate-300">|</span>
                <span>{currentJob.assessor_name}</span>
              </div>
            </div>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 ${WORKFLOW_STATUS_COLORS[currentJob.workflow_status]}`}>
              <select
                value={currentJob.workflow_status}
                onChange={(e) => setWorkflowStatus(currentJob.id, e.target.value as WorkflowStatus)}
                className="bg-transparent text-xs font-medium cursor-pointer focus:outline-none"
              >
                {(Object.keys(WORKFLOW_STATUS_LABELS) as WorkflowStatus[]).map((s) => (
                  <option key={s} value={s}>{WORKFLOW_STATUS_LABELS[s]}</option>
                ))}
              </select>
            </span>
          </div>
        </div>
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button
            onClick={() => router.push("/job/photos")}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
            Photos ({currentJob.photos.length})
          </button>
          {currentJob.status === "ready" && (
            <>
              <span className="text-slate-300">|</span>
              <button
                onClick={() => router.push("/job/report")}
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                View report
              </button>
            </>
          )}
        </div>
      </div>

      {/* Assessment Details */}
      <details className="bg-white border border-slate-200 rounded-lg shadow-sm mb-8 group">
        <summary className="px-6 py-4 text-sm font-semibold text-slate-900 cursor-pointer select-none list-none flex items-center justify-between">
          <span className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Assessment Details
          </span>
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 group-open:rotate-180 transition-transform"><polyline points="6 9 12 15 18 9"/></svg>
        </summary>
        <div className="px-6 pb-6 border-t border-slate-100">
          <DetailsForm details={currentJob.details} onChange={updateJobDetails} />
        </div>
      </details>

      {/* Measures in Place */}
      <div className="mb-8">
        <MeasuresSection
          measures={currentJob.measures}
          photos={currentJob.photos}
          onAdd={addMeasure}
          onUpdate={updateMeasure}
          onAddPhoto={addMeasurePhoto}
          onRemovePhoto={removeMeasurePhoto}
          onDelete={deleteMeasure}
        />
      </div>

      {/* Hazards */}
      <HazardsSection
        findings={allFindings}
        onAdd={(finding: Finding) => addFinding(finding)}
        onDelete={deleteFinding}
      />
    </main>
  );
}
