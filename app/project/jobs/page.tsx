"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/context";
import {
  Job,
  JOB_TYPE_LABELS,
  WorkflowStatus,
  WORKFLOW_STATUS_LABELS,
  WORKFLOW_STATUS_COLORS,
} from "@/lib/types";
import PremisesSummary from "@/components/PremisesSummary";
import PremisesDetailsForm from "@/components/PremisesDetailsForm";

export default function PremisesJobsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    premisesList,
    currentPremises,
    selectPremises,
    selectJob,
    deleteJob,
    setWorkflowStatus,
    updatePremisesDetails,
    setPremisesHeaderImage,
  } = useApp();

  const paramId = searchParams.get("id");

  useEffect(() => {
    if (paramId) {
      const exists = premisesList.some((p) => p.id === paramId);
      if (exists) {
        selectPremises(paramId);
      } else {
        router.replace("/");
      }
    } else if (!currentPremises) {
      router.replace("/");
    }
  }, [paramId, premisesList, currentPremises, selectPremises, router]);

  if (!currentPremises) return null;

  function handleSelectJob(job: Job) {
    selectJob(job.id);
    router.push(`/project/job/overview?id=${job.id}`);
  }

  return (
    <main className="w-full max-w-6xl mx-auto px-8 pt-12 pb-24">
      <PremisesSummary premises={currentPremises} />

      <details className="bg-white border border-neutral-200/80 rounded-2xl mt-4 group">
        <summary className="px-6 py-4 text-sm font-semibold text-ink cursor-pointer select-none list-none flex items-center justify-between hover:bg-neutral-50/60 rounded-2xl transition-colors">
          <span className="flex items-center gap-2.5">
            Premises details
          </span>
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
          <PremisesDetailsForm
            details={currentPremises.details}
            onChange={updatePremisesDetails}
            headerImage={currentPremises.header_image}
            onHeaderImageChange={setPremisesHeaderImage}
          />
        </div>
      </details>

      <div className="flex items-end justify-between mt-14 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-500 mb-2">
            Jobs
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-ink">
            Assessments
          </h2>
        </div>
        <button
          onClick={() => router.push(`/project/job/new?projectId=${currentPremises.id}`)}
          className="bg-brand text-brand-foreground px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-dim transition-colors"
        >
          New job
        </button>
      </div>

      {currentPremises.jobs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/60 p-16 text-center">
          <p className="text-ink text-base font-medium">No jobs yet</p>
          <p className="text-neutral-500 text-sm mt-2">
            Create a job to start an assessment.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-100 bg-neutral-50/60">
                {["Type", "Date", "Assessor", "Hazards", "Status", ""].map((h, i) => (
                  <th
                    key={i}
                    className="px-5 py-3 text-left text-[11px] font-semibold tracking-wider text-neutral-500 uppercase last:w-12"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {currentPremises.jobs.map((job) => (
                <tr
                  key={job.id}
                  onClick={() => handleSelectJob(job)}
                  className="hover:bg-neutral-50/60 cursor-pointer transition-colors group"
                >
                  <td className="px-5 py-4 font-medium text-ink">
                    {JOB_TYPE_LABELS[job.type]}
                  </td>
                  <td className="px-5 py-4 text-neutral-600 tabular-nums">
                    {job.assessment_date}
                  </td>
                  <td className="px-5 py-4 text-neutral-600">{job.assessor_name}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full bg-neutral-100 text-neutral-700 text-xs font-medium">
                      {job.findings.length +
                        job.photos.reduce(
                          (n, p) => n + (p.analysis?.findings.length ?? 0),
                          0,
                        )}
                    </span>
                  </td>
                  <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 ${WORKFLOW_STATUS_COLORS[job.workflow_status]}`}
                    >
                      <select
                        value={job.workflow_status}
                        onChange={(e) =>
                          setWorkflowStatus(
                            job.id,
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
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteJob(job.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-red-500 p-1.5 rounded-lg transition-all"
                      title="Delete job"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
