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
  const { premisesList, currentPremises, selectPremises, selectJob, deleteJob, setWorkflowStatus, updatePremisesDetails, setPremisesHeaderImage } = useApp();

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
    <main className="w-full max-w-7xl mx-auto px-8 py-8">
      <PremisesSummary premises={currentPremises} />

      <details className="bg-white border border-slate-200 rounded-lg shadow-sm mt-6 group">
        <summary className="px-6 py-4 text-sm font-semibold text-slate-900 cursor-pointer select-none list-none flex items-center justify-between">
          <span className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            Premises Details
          </span>
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 group-open:rotate-180 transition-transform"><polyline points="6 9 12 15 18 9"/></svg>
        </summary>
        <div className="px-6 pb-6 border-t border-slate-100">
          <PremisesDetailsForm
            details={currentPremises.details}
            onChange={updatePremisesDetails}
            headerImage={currentPremises.header_image}
            onHeaderImageChange={setPremisesHeaderImage}
          />
        </div>
      </details>

      <div className="flex items-center justify-between mt-8 mb-4">
        <h2 className="text-lg font-semibold text-slate-900">Jobs</h2>
        <button
          onClick={() => router.push(`/project/job/new?projectId=${currentPremises.id}`)}
          className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          + New job
        </button>
      </div>

      {currentPremises.jobs.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-lg p-10 text-center">
          <p className="text-slate-600 text-sm font-medium">No jobs yet</p>
          <p className="text-slate-400 text-xs mt-1">
            Create a job to start an assessment for this premises
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Assessor
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Photos
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Hazards
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-5 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentPremises.jobs.map((job) => (
                <tr
                  key={job.id}
                  onClick={() => handleSelectJob(job)}
                  className="hover:bg-slate-50 cursor-pointer transition-colors group"
                >
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {JOB_TYPE_LABELS[job.type]}
                  </td>
                  <td className="px-5 py-3.5 text-slate-500 tabular-nums">
                    {job.assessment_date}
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">
                    {job.assessor_name}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                      {job.photos.length}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                      {job.findings.length +
                        job.photos.reduce(
                          (n, p) => n + (p.analysis?.findings.length ?? 0),
                          0
                        )}
                    </span>
                  </td>
                  <td
                    className="px-5 py-3.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 ${WORKFLOW_STATUS_COLORS[job.workflow_status]}`}
                    >
                      <select
                        value={job.workflow_status}
                        onChange={(e) =>
                          setWorkflowStatus(
                            job.id,
                            e.target.value as WorkflowStatus
                          )
                        }
                        className="bg-transparent text-xs font-medium cursor-pointer focus:outline-none"
                      >
                        {(
                          Object.keys(
                            WORKFLOW_STATUS_LABELS
                          ) as WorkflowStatus[]
                        ).map((s) => (
                          <option key={s} value={s}>
                            {WORKFLOW_STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteJob(job.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 p-1 rounded transition-all"
                      title="Delete job"
                    >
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
