"use client";

import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { Premises } from "@/lib/types";

export default function PremisesListPage() {
  const router = useRouter();
  const { premisesList, selectPremises, deletePremises } = useApp();

  function handleSelect(premises: Premises) {
    selectPremises(premises.id);
    router.push("/premises/jobs");
  }

  return (
    <main className="max-w-4xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Premises</h1>
          <p className="text-sm text-slate-500 mt-1">
            Select a premises to view or create assessments
          </p>
        </div>
        <button
          onClick={() => router.push("/premises/new")}
          className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          New premises
        </button>
      </div>

      {premisesList.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
          <p className="text-slate-500 text-sm">
            No premises yet. Add one to get started.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Name</th>
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Address</th>
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Jobs</th>
                <th className="px-4 py-2.5 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {premisesList.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => handleSelect(p)}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                  <td className="px-4 py-3 text-slate-500">{p.address}</td>
                  <td className="px-4 py-3 text-slate-500">{p.jobs.length}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePremises(p.id);
                      }}
                      className="text-slate-400 hover:text-red-600 text-xs transition-colors"
                      title="Delete premises"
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
