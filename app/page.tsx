"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { Premises } from "@/lib/types";

export default function PremisesListPage() {
  const router = useRouter();
  const { premisesList, selectPremises, deletePremises } = useApp();

  function handleSelect(premises: Premises) {
    selectPremises(premises.id);
    router.push(`/project/jobs?id=${premises.id}`);
  }

  return (
    <main className="w-full max-w-7xl mx-auto px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Premises</h1>
          <p className="text-sm text-slate-500 mt-1">
            Select a premises to view or create assessments
          </p>
        </div>
        <button
          onClick={() => router.push("/project/new")}
          className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          + New premises
        </button>
      </div>

      {premisesList.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-lg p-12 text-center">
          <div className="text-slate-300 text-4xl mb-3">&#x1F3E2;</div>
          <p className="text-slate-600 text-sm font-medium">No premises yet</p>
          <p className="text-slate-400 text-xs mt-1">
            Add a premises to start creating assessments
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Address
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Jobs
                </th>
                <th className="px-5 py-3 w-20"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {premisesList.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => handleSelect(p)}
                  className="hover:bg-slate-50 cursor-pointer transition-colors group"
                >
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {p.name}
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">{p.address}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                      {p.jobs.length}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePremises(p.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 p-1 rounded transition-all"
                      title="Delete premises"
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
