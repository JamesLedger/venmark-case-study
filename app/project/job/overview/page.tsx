"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/context";
import {
  Finding,
  PhotoAnalysis,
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
    setAnalysisForPhoto,
    setStatus,
  } = useApp();

  const paramId = searchParams.get("id");

  const [extracting, setExtracting] = useState(false);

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

  const unanalysedCount = currentJob.photos.filter((p) => !p.analysis).length;

  async function handleGenerate() {
    if (!currentJob || !currentPremises || currentJob.photos.length === 0) return;
    setExtracting(true);
    setStatus("extracting");

    const photosToAnalyse = currentJob.photos.filter((p) => !p.analysis);
    const BATCH_SIZE = 3;

    for (let i = 0; i < photosToAnalyse.length; i += BATCH_SIZE) {
      const batch = photosToAnalyse.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map(async (photo) => {
          try {
            const res = await fetch("/api/analyse-photo", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                data_url: photo.data_url,
                location_hint: photo.location_hint,
                premises: {
                  name: currentPremises.name,
                  address: currentPremises.address,
                  use: currentPremises.use,
                  responsible_person: currentPremises.responsible_person,
                },
              }),
            });

            if (!res.ok) {
              const data = await res.json();
              setAnalysisForPhoto(photo.id, null, data.error || "Request failed");
              return;
            }

            const analysis: PhotoAnalysis = await res.json();
            setAnalysisForPhoto(photo.id, analysis, null);
          } catch (err) {
            setAnalysisForPhoto(
              photo.id,
              null,
              err instanceof Error ? err.message : "Unknown error"
            );
          }
        })
      );
    }

    setStatus("ready");
    setExtracting(false);
  }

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
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center gap-3">
          <button
            onClick={() => router.push(`/project/job/photos?id=${currentJob.id}`)}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
            Photos ({currentJob.photos.length})
          </button>
          {currentJob.photos.length > 0 && unanalysedCount > 0 && (
            <>
              <span className="text-slate-300">|</span>
              <button
                onClick={handleGenerate}
                disabled={extracting}
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {extracting ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                    Analysing {unanalysedCount} photo{unanalysedCount !== 1 ? "s" : ""}...
                  </>
                ) : (
                  <>
                    Analyse {unanalysedCount} photo{unanalysedCount !== 1 ? "s" : ""}
                  </>
                )}
              </button>
            </>
          )}
          <div className="ml-auto">
            <button
              onClick={() => router.push(`/project/job/report?id=${currentJob.id}`)}
              className="inline-flex items-center gap-1.5 bg-slate-800 text-white px-4 py-1.5 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              Generate Report
            </button>
          </div>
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
    </main>
  );
}
