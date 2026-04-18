"use client";

import { useState } from "react";
import { CATEGORIES, Finding } from "@/lib/types";
import { riskOverall, riskColor, riskLabel } from "@/lib/risk";

function nextFindingId(
  category: string,
  existingFindings: Finding[]
): string {
  const catIndex = (CATEGORIES as readonly string[]).indexOf(category) + 1;
  const count =
    existingFindings.filter((f) => f.category === category).length + 1;
  return `${catIndex}.${count}`;
}

type FormState = {
  category: string;
  location: string;
  hazard_description: string;
  persons_affected: string;
  existing_controls: string;
  cur_l: number;
  cur_s: number;
  recommendations: string;
  res_l: number;
  res_s: number;
};

const emptyForm = (): FormState => ({
  category: CATEGORIES[0],
  location: "",
  hazard_description: "",
  persons_affected: "",
  existing_controls: "",
  cur_l: 3,
  cur_s: 3,
  recommendations: "",
  res_l: 2,
  res_s: 2,
});

function RiskSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-slate-500">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="border border-slate-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400 w-16"
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </div>
  );
}

function HazardRow({
  finding,
  onDelete,
}: {
  finding: Finding;
  onDelete: () => void;
}) {
  return (
    <tr className="border-b border-slate-100 last:border-0 align-top">
      <td className="px-3 py-2 text-slate-500 whitespace-nowrap">{finding.id}</td>
      <td className="px-3 py-2 text-slate-500 text-xs">{finding.category}</td>
      <td className="px-3 py-2">
        <p className="font-medium text-slate-900 text-sm">{finding.hazard_description}</p>
        {finding.location && (
          <p className="text-xs text-slate-500 mt-0.5">{finding.location}</p>
        )}
      </td>
      <td className="px-3 py-2 text-xs text-slate-600">{finding.persons_affected}</td>
      <td className="px-3 py-2 text-xs text-slate-600">{finding.existing_controls}</td>
      <td className="px-3 py-2 text-center whitespace-nowrap">
        <span className={`text-xs font-semibold ${riskColor(finding.current_risk.overall)}`}>
          {finding.current_risk.likelihood}/{finding.current_risk.severity}{" "}
          <span className="font-bold">{riskLabel(finding.current_risk.overall)}</span>
        </span>
      </td>
      <td className="px-3 py-2 text-xs text-slate-600">{finding.recommendations}</td>
      <td className="px-3 py-2 text-center whitespace-nowrap">
        <span className={`text-xs font-semibold ${riskColor(finding.residual_risk.overall)}`}>
          {finding.residual_risk.likelihood}/{finding.residual_risk.severity}{" "}
          <span className="font-bold">{riskLabel(finding.residual_risk.overall)}</span>
        </span>
      </td>
      <td className="px-3 py-2 text-right">
        <button
          onClick={onDelete}
          className="text-slate-400 hover:text-red-600 text-xs transition-colors"
          title="Delete hazard"
        >
          x
        </button>
      </td>
    </tr>
  );
}

export default function HazardsSection({
  findings,
  onAdd,
  onDelete,
}: {
  findings: Finding[];
  onAdd: (finding: Finding) => void;
  onDelete: (id: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm());

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleAddHazard(e: React.FormEvent) {
    e.preventDefault();

    const curOverall = riskOverall(form.cur_l, form.cur_s);
    const resOverall = riskOverall(form.res_l, form.res_s);

    const finding: Finding = {
      id: nextFindingId(form.category, findings),
      category: form.category,
      location: form.location,
      hazard_description: form.hazard_description,
      persons_affected: form.persons_affected,
      existing_controls: form.existing_controls,
      current_risk: { likelihood: form.cur_l, severity: form.cur_s, overall: curOverall },
      recommendations: form.recommendations,
      residual_risk: { likelihood: form.res_l, severity: form.res_s, overall: resOverall },
    };

    onAdd(finding);
    setForm(emptyForm());
    setShowForm(false);
  }

  const formValid =
    form.hazard_description.trim() !== "" &&
    form.persons_affected.trim() !== "" &&
    form.recommendations.trim() !== "";

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          Hazards
          {findings.length > 0 && (
            <span className="text-xs font-normal text-slate-500 bg-slate-100 rounded-full px-2 py-0.5">
              {findings.length}
            </span>
          )}
        </h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-slate-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            Add hazard
          </button>
        )}
      </div>

      {findings.length > 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto mb-6 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">Ref</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Hazard / Location</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Persons</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Controls</th>
                <th className="px-3 py-2.5 text-center text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">Current</th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Recommendations</th>
                <th className="px-3 py-2.5 text-center text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">Residual</th>
                <th className="px-3 py-2.5 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {findings.map((f) => (
                <HazardRow
                  key={f.id}
                  finding={f}
                  onDelete={() => onDelete(f.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !showForm && (
          <div className="bg-white border border-dashed border-slate-300 rounded-lg p-8 text-center mb-6">
            <p className="text-slate-600 text-sm font-medium">No hazards recorded yet</p>
            <p className="text-slate-400 text-xs mt-1">Add hazards manually or generate them from photos</p>
          </div>
        )
      )}

      {showForm && (
        <form
          onSubmit={handleAddHazard}
          className="bg-white border border-slate-200 rounded-lg p-6 mb-6"
        >
          <h3 className="text-sm font-semibold text-slate-900 mb-4">New Hazard</h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
              <input
                type="text"
                placeholder="e.g. 3rd floor corridor"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Hazard Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              value={form.hazard_description}
              onChange={(e) => update("hazard_description", e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Persons Affected <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={2}
                value={form.persons_affected}
                onChange={(e) => update("persons_affected", e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Existing Control Measures
              </label>
              <textarea
                rows={2}
                value={form.existing_controls}
                onChange={(e) => update("existing_controls", e.target.value)}
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">Current Risk Rating</label>
              <div className="flex gap-4 items-end">
                <RiskSelect label="Likelihood" value={form.cur_l} onChange={(v) => update("cur_l", v)} />
                <RiskSelect label="Severity" value={form.cur_s} onChange={(v) => update("cur_s", v)} />
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500">Overall</span>
                  <span className={`text-sm font-bold py-1 ${riskColor(riskOverall(form.cur_l, form.cur_s))}`}>
                    {riskLabel(riskOverall(form.cur_l, form.cur_s))} ({riskOverall(form.cur_l, form.cur_s)})
                  </span>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">Residual Risk Rating</label>
              <div className="flex gap-4 items-end">
                <RiskSelect label="Likelihood" value={form.res_l} onChange={(v) => update("res_l", v)} />
                <RiskSelect label="Severity" value={form.res_s} onChange={(v) => update("res_s", v)} />
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500">Overall</span>
                  <span className={`text-sm font-bold py-1 ${riskColor(riskOverall(form.res_l, form.res_s))}`}>
                    {riskLabel(riskOverall(form.res_l, form.res_s))} ({riskOverall(form.res_l, form.res_s)})
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Additional Control Measures Recommended <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              value={form.recommendations}
              onChange={(e) => update("recommendations", e.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={!formValid}
              className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Save hazard
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(emptyForm());
              }}
              className="border border-slate-300 text-slate-700 px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
