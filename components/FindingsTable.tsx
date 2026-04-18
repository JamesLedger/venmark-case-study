"use client";

import { Finding } from "@/lib/types";

function RiskCell({ risk }: { risk: { likelihood: number; severity: number; overall: number } }) {
  return (
    <span className="text-xs whitespace-nowrap">
      {risk.likelihood}/{risk.severity}/{risk.overall}
    </span>
  );
}

export default function FindingsTable({
  category,
  findings,
}: {
  category: string;
  findings: Finding[];
}) {
  if (findings.length === 0) return null;

  return (
    <div className="mb-8 break-inside-avoid">
      <h3 className="text-sm font-semibold text-slate-800 mb-2">{category}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse border border-slate-300">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 px-2 py-1.5 text-left font-medium">ID</th>
              <th className="border border-slate-300 px-2 py-1.5 text-left font-medium">Location</th>
              <th className="border border-slate-300 px-2 py-1.5 text-left font-medium">Hazard Description</th>
              <th className="border border-slate-300 px-2 py-1.5 text-left font-medium">Persons Affected</th>
              <th className="border border-slate-300 px-2 py-1.5 text-left font-medium">Existing Controls</th>
              <th className="border border-slate-300 px-2 py-1.5 text-left font-medium">Current Risk (L/S/O)</th>
              <th className="border border-slate-300 px-2 py-1.5 text-left font-medium">Recommendations</th>
              <th className="border border-slate-300 px-2 py-1.5 text-left font-medium">Residual Risk (L/S/O)</th>
            </tr>
          </thead>
          <tbody>
            {findings.map((f) => (
              <tr key={f.id}>
                <td className="border border-slate-300 px-2 py-1.5 font-medium">{f.id}</td>
                <td className="border border-slate-300 px-2 py-1.5">{f.location}</td>
                <td className="border border-slate-300 px-2 py-1.5">{f.hazard_description}</td>
                <td className="border border-slate-300 px-2 py-1.5">{f.persons_affected}</td>
                <td className="border border-slate-300 px-2 py-1.5">{f.existing_controls}</td>
                <td className="border border-slate-300 px-2 py-1.5">
                  <RiskCell risk={f.current_risk} />
                </td>
                <td className="border border-slate-300 px-2 py-1.5">{f.recommendations}</td>
                <td className="border border-slate-300 px-2 py-1.5">
                  <RiskCell risk={f.residual_risk} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
