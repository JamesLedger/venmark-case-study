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
      <div className="flex items-end justify-between mb-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-500 mb-1.5">
            Follow-up actions
            {actions.length > 0 && (
              <span className="ml-2 font-normal text-neutral-400 normal-case tracking-normal">
                {actions.length}
              </span>
            )}
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            What&rsquo;s been done since
          </h2>
        </div>
        <button
          onClick={onAdd}
          className="bg-night text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-neutral-800 transition-colors"
        >
          Add action
        </button>
      </div>

      {actions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/60 p-12 text-center mb-4">
          <p className="text-ink text-base font-medium">
            No actions recorded yet
          </p>
          <p className="text-neutral-500 text-sm mt-1.5">
            Log remediation steps taken against hazard findings.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden">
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
