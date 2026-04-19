"use client";

import { Finding } from "@/lib/types";
import { riskColor, riskLabel } from "@/lib/risk";

function lsLabel(n: number) {
  if (n <= 2) return "L";
  if (n <= 3) return "M";
  return "H";
}

function RiskCells({
  risk,
}: {
  risk: { likelihood: number; severity: number; overall: number };
}) {
  return (
    <>
      <td className="border border-neutral-300 px-2 py-1.5 text-center">
        {lsLabel(risk.likelihood)}
      </td>
      <td className="border border-neutral-300 px-2 py-1.5 text-center">
        {lsLabel(risk.severity)}
      </td>
      <td
        className={`border border-neutral-300 px-2 py-1.5 text-center font-semibold ${riskColor(risk.overall)}`}
      >
        {riskLabel(risk.overall)}
      </td>
    </>
  );
}

export default function FindingsTable({
  category,
  groupIndex,
  findings,
}: {
  category: string;
  groupIndex: number;
  findings: Finding[];
}) {
  if (findings.length === 0) return null;

  return (
    <div className="mb-6 break-inside-avoid">
      <table className="w-full text-xs border-collapse border border-neutral-300">
        <thead>
          <tr className="bg-night text-white">
            <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold w-16">
              ID Ref
            </th>
            <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">
              Hazard Description / Location
            </th>
            <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">
              Persons Affected &amp; How they May be Affected
            </th>
            <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">
              Existing Control Measures
            </th>
            <th className="border border-neutral-300 px-2 py-1.5 text-center font-semibold" colSpan={3}>
              Current Risk Rating
              <div className="grid grid-cols-3 text-[10px] font-normal mt-0.5">
                <span>L</span>
                <span>S</span>
                <span>O</span>
              </div>
            </th>
            <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">
              Additional Control Measures Recommended (if required)
            </th>
            <th className="border border-neutral-300 px-2 py-1.5 text-center font-semibold" colSpan={3}>
              Residual Risk Rating
              <div className="grid grid-cols-3 text-[10px] font-normal mt-0.5">
                <span>L</span>
                <span>S</span>
                <span>O</span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="bg-amber-50">
            <td className="border border-neutral-300 px-2 py-1.5 font-semibold text-red-700">
              {groupIndex}
            </td>
            <td
              className="border border-neutral-300 px-2 py-1.5 font-semibold text-red-700"
              colSpan={10}
            >
              {category}
            </td>
          </tr>
          {findings.map((f, i) => (
            <tr key={f.id}>
              <td className="border border-neutral-300 px-2 py-1.5 font-medium align-top">
                {groupIndex}.{i + 1}
              </td>
              <td className="border border-neutral-300 px-2 py-1.5 align-top">
                <div>{f.hazard_description}</div>
                {f.location && (
                  <div className="text-slate-500 mt-1">{f.location}</div>
                )}
              </td>
              <td className="border border-neutral-300 px-2 py-1.5 align-top">
                {f.persons_affected}
              </td>
              <td className="border border-neutral-300 px-2 py-1.5 align-top">
                {f.existing_controls || "None."}
              </td>
              <RiskCells risk={f.current_risk} />
              <td className="border border-neutral-300 px-2 py-1.5 align-top">
                {f.recommendations}
              </td>
              <RiskCells risk={f.residual_risk} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
