"use client";

import { useState } from "react";
import { ActionTaken, Finding, JobType, Premises } from "@/lib/types";

function formatToday(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

function nextActionRef(existing: ActionTaken[]): string {
  const nums = existing
    .map((a) => {
      const m = a.finding_ref.match(/^A-(\d+)/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter((n) => n > 0);
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `A-${next}`;
}

export default function ActionsSection({
  actions,
  findings,
  premises,
  jobType,
  onAdd,
  onUpdate,
  onDelete,
}: {
  actions: ActionTaken[];
  findings: Finding[];
  premises: Premises;
  jobType: JobType;
  onAdd: (fields?: Partial<Omit<ActionTaken, "id">>) => void;
  onUpdate: (id: string, fields: Partial<Omit<ActionTaken, "id">>) => void;
  onDelete: (id: string) => void;
}) {
  const [aiInput, setAiInput] = useState("");
  const [expanding, setExpanding] = useState(false);
  const [expandError, setExpandError] = useState<string | null>(null);

  const cell =
    "w-full border-0 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400 rounded";

  async function handleExpand() {
    const description = aiInput.trim();
    if (!description || expanding) return;

    setExpanding(true);
    setExpandError(null);

    try {
      const res = await fetch("/api/expand-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          today: formatToday(),
          job_type: jobType,
          premises: {
            name: premises.name,
            address: premises.address,
            use: premises.use,
            responsible_person: premises.responsible_person,
          },
          findings: findings.map((f) => ({
            id: f.id,
            category: f.category,
            location: f.location,
            hazard_description: f.hazard_description,
            recommendations: f.recommendations,
          })),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to expand action");
      }

      const data = (await res.json()) as Partial<Omit<ActionTaken, "id">>;
      onAdd({ ...data, finding_ref: nextActionRef(actions) });
      setAiInput("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setExpandError(message);
    } finally {
      setExpanding(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleExpand();
    }
  }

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
          onClick={() => onAdd({ finding_ref: nextActionRef(actions) })}
          className="border border-neutral-300 text-neutral-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-neutral-50 transition-colors"
        >
          Add blank row
        </button>
      </div>

      <div className="bg-white border border-neutral-200/80 rounded-2xl p-5 mb-4">
        <label className="block text-xs font-semibold tracking-[0.15em] uppercase text-neutral-500 mb-2">
          Describe an action — AI will fill out the details
        </label>
        <div className="flex gap-3 items-start">
          <textarea
            rows={2}
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. replaced missing fire door closer on 2nd floor stairwell"
            disabled={expanding}
            className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors disabled:opacity-60"
          />
          <button
            onClick={handleExpand}
            disabled={!aiInput.trim() || expanding}
            className="bg-night text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            {expanding ? (
              <>
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                Expanding
              </>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 3v4" />
                  <path d="M19 17v4" />
                  <path d="M3 5h4" />
                  <path d="M17 19h4" />
                  <path d="M12 2v4" />
                  <path d="M12 18v4" />
                  <path d="m4.93 4.93 2.83 2.83" />
                  <path d="m16.24 16.24 2.83 2.83" />
                </svg>
                Expand with AI
              </>
            )}
          </button>
        </div>
        {expandError && (
          <p className="text-xs text-red-500 mt-2">{expandError}</p>
        )}
      </div>

      {actions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/60 p-12 text-center mb-4">
          <p className="text-ink text-base font-medium">
            No actions recorded yet
          </p>
          <p className="text-neutral-500 text-sm mt-1.5">
            Describe a remediation step above and AI will expand it, or add a blank row.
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
                      placeholder="A-1"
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
