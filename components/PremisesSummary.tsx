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
      <div className="text-xs text-slate-500">
        <span className="font-medium text-slate-700">{premises.name}</span>
        <span className="mx-1.5 text-slate-300">|</span>
        {premises.address}
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg px-5 py-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {premises.name}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">{premises.address}</p>
        </div>
      </div>
      <div className="mt-3 flex gap-6 text-xs text-slate-500">
        <div>
          <span className="text-slate-400">Use: </span>
          <span className="text-slate-700">{premises.use}</span>
        </div>
        <div>
          <span className="text-slate-400">Responsible person: </span>
          <span className="text-slate-700">{premises.responsible_person}</span>
        </div>
      </div>
    </div>
  );
}
