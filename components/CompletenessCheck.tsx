"use client";

import { CATEGORIES } from "@/lib/types";

export default function CompletenessCheck({
  coveredCategories,
}: {
  coveredCategories: Set<string>;
}) {
  return (
    <div className="break-inside-avoid">
      <table className="w-full text-sm border-collapse border border-slate-300">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-300 px-3 py-2 text-left font-medium">Category</th>
            <th className="border border-slate-300 px-3 py-2 text-left font-medium w-32">Status</th>
          </tr>
        </thead>
        <tbody>
          {CATEGORIES.map((cat) => {
            const covered = coveredCategories.has(cat);
            return (
              <tr key={cat}>
                <td className="border border-slate-300 px-3 py-1.5">{cat}</td>
                <td className="border border-slate-300 px-3 py-1.5">
                  {covered ? (
                    <span className="text-green-700 font-medium">Covered</span>
                  ) : (
                    <span className="text-red-600 font-medium">Not covered</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
