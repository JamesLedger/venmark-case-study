"use client";

import { ActionTaken } from "@/lib/types";

export default function ActionsSection({
  actions,
  onAdd,
  onUpdate,
  onDelete,
}: {
  actions: ActionTaken[];
  onAdd: () => void;
  onUpdate: (id: string, fields: Partial<Omit<ActionTaken, "id">>) => void;
  onDelete: (id: string) => void;
}) {
  const cell =
    "w-full border-0 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400 rounded";

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          Follow-up Actions
          {actions.length > 0 && (
            <span className="text-xs font-normal text-slate-500 bg-slate-100 rounded-full px-2 py-0.5">
              {actions.length}
            </span>
          )}
        </h2>
        <button
          onClick={onAdd}
          className="bg-slate-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          Add action
        </button>
      </div>

      {actions.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-lg p-8 text-center mb-4">
          <p className="text-slate-600 text-sm font-medium">
            No actions recorded yet
          </p>
          <p className="text-slate-400 text-xs mt-1">
            Log remediation steps taken against hazard findings
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-32">Date</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-24">ID Ref</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions Taken</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-40">By Whom</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Further Actions</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-32">Date Due</th>
                <th className="px-3 py-2.5 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {actions.map((a) => (
                <tr key={a.id} className="border-b border-slate-100 last:border-0 align-top">
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      value={a.date}
                      onChange={(e) => onUpdate(a.id, { date: e.target.value })}
                      placeholder="DD/MM/YYYY"
                      className={cell}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      value={a.finding_ref}
                      onChange={(e) => onUpdate(a.id, { finding_ref: e.target.value })}
                      placeholder="H-1.0"
                      className={cell}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <textarea
                      rows={2}
                      value={a.action}
                      onChange={(e) => onUpdate(a.id, { action: e.target.value })}
                      className={cell}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      value={a.by_whom}
                      onChange={(e) => onUpdate(a.id, { by_whom: e.target.value })}
                      className={cell}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <textarea
                      rows={2}
                      value={a.further_actions}
                      onChange={(e) => onUpdate(a.id, { further_actions: e.target.value })}
                      className={cell}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      value={a.date_due}
                      onChange={(e) => onUpdate(a.id, { date_due: e.target.value })}
                      placeholder="DD/MM/YYYY"
                      className={cell}
                    />
                  </td>
                  <td className="px-2 py-2 text-right">
                    <button
                      onClick={() => onDelete(a.id)}
                      className="text-slate-400 hover:text-red-600 text-xs transition-colors"
                      title="Delete action"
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
    </div>
  );
}
