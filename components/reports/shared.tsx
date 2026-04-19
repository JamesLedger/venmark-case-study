import { ReactNode } from "react";

export function lsLabel(n: number) {
  if (n <= 2) return "L";
  if (n <= 3) return "M";
  return "H";
}

export function riskWord(overall: number) {
  if (overall <= 2) return "LOW";
  if (overall <= 3) return "MEDIUM";
  return "HIGH";
}

export function Row({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <tr className="align-top">
      <td className="border border-neutral-300 px-3 py-2 font-semibold bg-night text-white w-64">
        {label}
      </td>
      <td className="border border-neutral-300 px-3 py-2 whitespace-pre-wrap">
        {children || <span className="text-slate-300">—</span>}
      </td>
    </tr>
  );
}

export function SubHeading({ label }: { label: string }) {
  return (
    <tr>
      <td
        colSpan={2}
        className="border border-neutral-300 px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase bg-slate-100 text-slate-700"
      >
        {label}
      </td>
    </tr>
  );
}

export function PrintButton() {
  return (
    <div className="no-print mb-8 flex gap-3">
      <button
        onClick={() => window.print()}
        className="bg-night text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-neutral-800 transition-colors"
      >
        Print / Save as PDF
      </button>
    </div>
  );
}
