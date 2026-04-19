"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import ActionsSection from "@/components/ActionsSection";

export default function JobPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    currentPremises,
    currentJob,
    selectJobById,
    addFinding,
    deleteFinding,
    setWorkflowStatus,
    updateJobDetails,
    addMeasure,
    updateMeasure,
    addMeasurePhoto,
    removeMeasurePhoto,
    deleteMeasure,
    addActionTaken,
    updateActionTaken,
    deleteActionTaken,
  } = useApp();

  const paramId = searchParams.get("id");

  useEffect(() => {
    if (paramId) {
      selectJobById(paramId);
    } else if (!currentJob) {
      router.replace("/");
    }
  }, [paramId, selectJobById, currentJob, router]);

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
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-center">
          <button
            onClick={() => router.push(`/project/job/report?id=${currentJob.id}`)}
            className="inline-flex items-center gap-1.5 bg-slate-800 text-white px-4 py-1.5 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            Create Report
          </button>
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
          premises={currentPremises}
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
        premises={currentPremises}
        onAdd={(finding: Finding) => addFinding(finding)}
        onDelete={deleteFinding}
      />

      {/* Follow-up Actions */}
      <div className="mt-8">
        <ActionsSection
          actions={currentJob.actions_taken}
          onAdd={addActionTaken}
          onUpdate={updateActionTaken}
          onDelete={deleteActionTaken}
        />
      </div>
    </main>
  );
}
