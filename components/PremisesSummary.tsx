"use client";

import { PremisesDetails } from "@/lib/types";

export default function PremisesSummary({ premises }: { premises: PremisesDetails }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-md px-4 py-3">
      <p className="text-sm font-medium text-slate-900">{premises.name}</p>
      <p className="text-sm text-slate-500">{premises.address}</p>
    </div>
  );
}
