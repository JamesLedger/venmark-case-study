"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import {
  CATEGORIES,
  Finding,
  RiskRating,
  JOB_TYPE_LABELS,
  WORKFLOW_STATUS_LABELS,
  WORKFLOW_STATUS_COLORS,
} from "@/lib/types";

// --- Risk helpers ---

function riskOverall(l: number, s: number) {
  // L×S mapped to 1–5 bands
  const raw = l * s;
  if (raw <= 2) return 1;
  if (raw <= 6) return 2;
  if (raw <= 12) return 3;
  if (raw <= 18) return 4;
  return 5;
}

function riskColor(overall: number) {
  if (overall <= 2) return "text-green-700";
  if (overall <= 3) return "text-amber-600";
  return "text-red-600";
}

function riskLabel(overall: number) {
  if (overall <= 2) return "L";
  if (overall <= 3) return "M";
  return "H";
}

// Auto-generate a finding ID ref like "1.1", "1.2"
function nextFindingId(
  category: string,
  existingFindings: Finding[]
): string {
  const catIndex = (CATEGORIES as readonly string[]).indexOf(category) + 1;
  const count =
    existingFindings.filter((f) => f.category === category).length + 1;
  return `${catIndex}.${count}`;
}

// --- Empty form state ---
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

// --- Risk Rating select ---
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

// --- Hazard row ---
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

// --- Page ---
export default function JobPage() {
  const router = useRouter();
  const { currentPremises, currentJob, addFinding, deleteFinding } = useApp();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm());

  useEffect(() => {
    if (!currentPremises || !currentJob) {
      router.replace("/");
    }
  }, [currentPremises, currentJob, router]);

  if (!currentPremises || !currentJob) return null;

  // All findings: manual first, then photo-extracted
  const photoFindings = currentJob.photos.flatMap(
    (p) => p.analysis?.findings ?? []
  );
  const allFindings = [...currentJob.findings, ...photoFindings];

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleAddHazard(e: React.FormEvent) {
    e.preventDefault();

    const curOverall = riskOverall(form.cur_l, form.cur_s);
    const resOverall = riskOverall(form.res_l, form.res_s);

    const finding: Finding = {
      id: nextFindingId(form.category, allFindings),
      category: form.category,
      location: form.location,
      hazard_description: form.hazard_description,
      persons_affected: form.persons_affected,
      existing_controls: form.existing_controls,
      current_risk: { likelihood: form.cur_l, severity: form.cur_s, overall: curOverall },
      recommendations: form.recommendations,
      residual_risk: { likelihood: form.res_l, severity: form.res_s, overall: resOverall },
    };

    addFinding(finding);
    setForm(emptyForm());
    setShowForm(false);
  }

  const formValid =
    form.hazard_description.trim() !== "" &&
    form.persons_affected.trim() !== "" &&
    form.recommendations.trim() !== "";

  return (
    <main className="max-w-5xl mx-auto px-6 py-8">
      {/* Job header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-500 mb-0.5">{currentPremises.name} — {currentPremises.address}</p>
            <h1 className="text-lg font-semibold text-slate-900">
              {JOB_TYPE_LABELS[currentJob.type]} Assessment
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {currentJob.assessment_date} · {currentJob.assessor_name}
            </p>
          </div>
          <span
            className={`inline-block px-2 py-0.5 text-xs font-medium rounded ${WORKFLOW_STATUS_COLORS[currentJob.workflow_status]}`}
          >
            {WORKFLOW_STATUS_LABELS[currentJob.workflow_status]}
          </span>
        </div>
        <div className="mt-4 flex gap-3">
          <button
            onClick={() => router.push("/job/photos")}
            className="border border-slate-300 text-slate-700 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Photos ({currentJob.photos.length})
          </button>
          {currentJob.status === "ready" && (
            <button
              onClick={() => router.push("/job/report")}
              className="border border-slate-300 text-slate-700 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              View report
            </button>
          )}
        </div>
      </div>

      {/* Hazards section */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Hazards
          {allFindings.length > 0 && (
            <span className="ml-2 text-sm font-normal text-slate-500">
              ({allFindings.length})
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

      {/* Hazards table */}
      {allFindings.length > 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto mb-6">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-3 py-2 text-left font-medium text-slate-600 whitespace-nowrap">Ref</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">Category</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">Hazard / Location</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">Persons Affected</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">Existing Controls</th>
                <th className="px-3 py-2 text-center font-medium text-slate-600 whitespace-nowrap">Current Risk</th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">Recommendations</th>
                <th className="px-3 py-2 text-center font-medium text-slate-600 whitespace-nowrap">Residual Risk</th>
                <th className="px-3 py-2 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {allFindings.map((f) => (
                <HazardRow
                  key={f.id}
                  finding={f}
                  onDelete={() => deleteFinding(f.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !showForm && (
          <div className="bg-white border border-slate-200 rounded-lg p-10 text-center mb-6">
            <p className="text-slate-500 text-sm">
              No hazards yet. Add one manually or generate from photos.
            </p>
          </div>
        )
      )}

      {/* Add hazard form */}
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
    </main>
  );
}
