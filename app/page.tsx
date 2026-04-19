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
    <main className="w-full max-w-6xl mx-auto px-8 pt-16 pb-24">
      <div className="flex items-end justify-between mb-12">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-500 mb-3">
            Assessments
          </p>
          <h1 className="text-5xl font-semibold tracking-tight text-ink">
            Premises
          </h1>
          <p className="text-base text-neutral-500 mt-3 max-w-md">
            Every property you assess, in one place.
          </p>
        </div>
        <button
          onClick={() => router.push("/project/new")}
          className="bg-brand text-brand-foreground px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-brand-dim transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
        >
          New premises
        </button>
      </div>

      {premisesList.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/60 p-16 text-center">
          <p className="text-ink text-lg font-medium">No premises yet</p>
          <p className="text-neutral-500 text-sm mt-2 max-w-sm mx-auto">
            Add your first property to start an assessment.
          </p>
          <button
            onClick={() => router.push("/project/new")}
            className="mt-6 bg-night text-white px-5 py-2.5 rounded-full text-sm font-medium hover:bg-neutral-800 transition-colors"
          >
            Add premises
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {premisesList.map((p) => (
            <div
              key={p.id}
              onClick={() => handleSelect(p)}
              className="group relative bg-white border border-neutral-200/80 rounded-2xl p-6 cursor-pointer hover:border-neutral-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all"
            >
              <div className="flex items-start gap-4">
                {p.header_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.header_image.data_url}
                    alt={p.header_image.file_name}
                    className="w-20 h-20 rounded-xl object-cover border border-neutral-200 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-400">
                      <path d="M3 21h18" />
                      <path d="M5 21V7l8-4v18" />
                      <path d="M19 21V11l-6-4" />
                    </svg>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-semibold text-ink tracking-tight truncate">
                    {p.name}
                  </h2>
                  <p className="text-sm text-neutral-500 mt-0.5 truncate">
                    {p.address}
                  </p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-neutral-500">
                    <span>
                      {p.jobs.length} job{p.jobs.length === 1 ? "" : "s"}
                    </span>
                    {p.use && (
                      <>
                        <span className="text-neutral-300">·</span>
                        <span className="truncate">{p.use}</span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deletePremises(p.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-red-500 p-1.5 rounded-lg transition-all"
                  title="Delete premises"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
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
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
