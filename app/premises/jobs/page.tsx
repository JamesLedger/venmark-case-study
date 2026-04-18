"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import {
  Job,
  JOB_TYPE_LABELS,
  WorkflowStatus,
  WORKFLOW_STATUS_LABELS,
  WORKFLOW_STATUS_COLORS,
} from "@/lib/types";
import PremisesSummary from "@/components/PremisesSummary";

function destinationFor(_job: Job) {
  return "/job";
}

export default function PremisesJobsPage() {
  const router = useRouter();
  const { currentPremises, selectJob, deleteJob, setWorkflowStatus } = useApp();

  useEffect(() => {
    if (!currentPremises) {
      router.replace("/");
    }
  }, [currentPremises, router]);

  if (!currentPremises) return null;

  function handleSelectJob(job: Job) {
    selectJob(job.id);
    router.push(destinationFor(job));
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-8">
      <PremisesSummary premises={currentPremises} />

      <div className="flex items-center justify-between mt-6 mb-4">
        <h1 className="text-xl font-semibold text-slate-900">Jobs</h1>
        <button
          onClick={() => router.push("/job/new")}
          className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          New job
        </button>
      </div>

      {currentPremises.jobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
          <p className="text-slate-500 text-sm">
            No jobs yet for this premises. Create one to get started.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Type</th>
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Assessment Date</th>
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Assessor</th>
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Photos</th>
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Hazards</th>
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Status</th>
                <th className="px-4 py-2.5 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {currentPremises.jobs.map((job) => (
                <tr
                  key={job.id}
                  onClick={() => handleSelectJob(job)}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {JOB_TYPE_LABELS[job.type]}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{job.assessment_date}</td>
                  <td className="px-4 py-3 text-slate-500">{job.assessor_name}</td>
                  <td className="px-4 py-3 text-slate-500">{job.photos.length}</td>
                  <td className="px-4 py-3 text-slate-500">
                    {job.findings.length + job.photos.reduce((n, p) => n + (p.analysis?.findings.length ?? 0), 0)}
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <span className={`inline-flex items-center rounded px-0.5 ${WORKFLOW_STATUS_COLORS[job.workflow_status]}`}>
                      <select
                        value={job.workflow_status}
                        onChange={(e) =>
                          setWorkflowStatus(job.id, e.target.value as WorkflowStatus)
                        }
                        className="bg-transparent text-xs font-medium py-0.5 pr-1 cursor-pointer focus:outline-none"
                      >
                        {(Object.keys(WORKFLOW_STATUS_LABELS) as WorkflowStatus[]).map((s) => (
                          <option key={s} value={s}>
                            {WORKFLOW_STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteJob(job.id);
                      }}
                      className="text-slate-400 hover:text-red-600 text-xs transition-colors"
                      title="Delete job"
                    >
                      x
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
