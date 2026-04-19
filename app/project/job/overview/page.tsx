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
  categoriesForJobType,
} from "@/lib/types";
import DetailsForm from "@/components/DetailsForm";
import MeasuresSection from "@/components/MeasuresSection";
import HazardsSection from "@/components/HazardsSection";
import ActionsSection from "@/components/ActionsSection";
import SummarySection from "@/components/SummarySection";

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
    updateJobSummary,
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
    (p) => p.analysis?.findings ?? [],
  );
  const allFindings = [...currentJob.findings, ...photoFindings];

  return (
    <main className="w-full max-w-6xl mx-auto px-8 pt-12 pb-24">
      {/* Hero */}
      <div className="mb-10">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-500 mb-2">
              {currentPremises.name}
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-ink">
              {JOB_TYPE_LABELS[currentJob.type]} assessment
            </h1>
            <div className="mt-3 flex items-center gap-3 text-sm text-neutral-500">
              <span className="tabular-nums">{currentJob.assessment_date}</span>
              <span className="text-neutral-300">·</span>
              <span>{currentJob.assessor_name}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 ${WORKFLOW_STATUS_COLORS[currentJob.workflow_status]}`}
            >
              <select
                value={currentJob.workflow_status}
                onChange={(e) =>
                  setWorkflowStatus(
                    currentJob.id,
                    e.target.value as WorkflowStatus,
                  )
                }
                className="bg-transparent text-xs font-medium cursor-pointer focus:outline-none"
              >
                {(Object.keys(WORKFLOW_STATUS_LABELS) as WorkflowStatus[]).map(
                  (s) => (
                    <option key={s} value={s}>
                      {WORKFLOW_STATUS_LABELS[s]}
                    </option>
                  ),
                )}
              </select>
            </span>
            <button
              onClick={() =>
                router.push(`/project/job/report?id=${currentJob.id}`)
              }
              className="bg-brand text-brand-foreground px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-dim transition-colors inline-flex items-center gap-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              Create report
            </button>
          </div>
        </div>
      </div>

      {/* Assessment Details */}
      <details className="bg-white border border-neutral-200/80 rounded-2xl mb-10 group">
        <summary className="px-6 py-4 text-sm font-semibold text-ink cursor-pointer select-none list-none flex items-center justify-between hover:bg-neutral-50/60 rounded-2xl transition-colors">
          <span>Report metadata</span>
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
            className="text-neutral-400 group-open:rotate-180 transition-transform"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </summary>
        <div className="px-6 pb-6 border-t border-neutral-100">
          <DetailsForm
            details={currentJob.details}
            onChange={updateJobDetails}
          />
        </div>
      </details>

      <div className="mb-10">
        <MeasuresSection
          measures={currentJob.measures}
          photos={currentJob.photos}
          premises={currentPremises}
          jobType={currentJob.type}
          onAdd={addMeasure}
          onUpdate={updateMeasure}
          onAddPhoto={addMeasurePhoto}
          onRemovePhoto={removeMeasurePhoto}
          onDelete={deleteMeasure}
        />
      </div>

      <div className="mb-10">
        <HazardsSection
          findings={allFindings}
          premises={currentPremises}
          categories={categoriesForJobType(currentJob.type)}
          jobType={currentJob.type}
          onAdd={(finding: Finding) => addFinding(finding)}
          onDelete={deleteFinding}
        />
      </div>

      <ActionsSection
        actions={currentJob.actions_taken}
        findings={allFindings}
        premises={currentPremises}
        jobType={currentJob.type}
        onAdd={addActionTaken}
        onUpdate={updateActionTaken}
        onDelete={deleteActionTaken}
      />

      <div className="mt-10">
        <SummarySection
          job={currentJob}
          premises={currentPremises}
          findings={allFindings}
          measures={currentJob.measures}
          actions={currentJob.actions_taken}
          summary={currentJob.summary}
          onChange={updateJobSummary}
        />
      </div>
    </main>
  );
}
