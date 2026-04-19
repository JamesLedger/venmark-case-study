"use client";

import { Premises } from "@/lib/types";

export default function PremisesSummary({
  premises,
  compact = false,
}: {
  premises: Premises;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="text-xs text-neutral-500">
        <span className="font-medium text-neutral-800">{premises.name}</span>
        <span className="mx-1.5 text-neutral-300">·</span>
        {premises.address}
      </div>
    );
  }

  return (
    <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 flex items-start gap-5">
      {premises.header_image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={premises.header_image.data_url}
          alt={premises.header_image.file_name}
          className="w-24 h-24 rounded-xl object-cover border border-neutral-200 shrink-0"
        />
      ) : (
        <div className="w-24 h-24 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-400">
            <path d="M3 21h18" />
            <path d="M5 21V7l8-4v18" />
            <path d="M19 21V11l-6-4" />
          </svg>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <h2 className="text-xl font-semibold tracking-tight text-ink">
          {premises.name}
        </h2>
        <p className="text-sm text-neutral-500 mt-0.5 whitespace-pre-line">
          {premises.address}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          <div>
            <span className="text-neutral-400">Use</span>
            <p className="text-neutral-800 mt-0.5">{premises.use || "—"}</p>
          </div>
          <div>
            <span className="text-neutral-400">Responsible person</span>
            <p className="text-neutral-800 mt-0.5">{premises.responsible_person || "—"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
