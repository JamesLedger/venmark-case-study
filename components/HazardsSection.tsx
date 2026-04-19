"use client";

import { useRef, useState } from "react";
import { Finding, JobType, Premises } from "@/lib/types";
import { compressImage } from "@/lib/resize-image";
import { riskOverall, riskColor, riskLabel } from "@/lib/risk";
import ImageLightbox from "@/components/ImageLightbox";

function nextHazardRef(existingFindings: Finding[]): string {
  const existingGroups = existingFindings
    .map((f) => {
      const match = f.id.match(/^H(\d+)\./);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => n > 0);
  const groupNum =
    existingGroups.length > 0 ? Math.max(...existingGroups) + 1 : 1;
  return `H-${groupNum}.0`;
}

function nextGroupRef(existingFindings: Finding[]): number {
  const existingGroups = existingFindings
    .map((f) => {
      const match = f.id.match(/^H(\d+)\./);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => n > 0);
  return existingGroups.length > 0 ? Math.max(...existingGroups) + 1 : 1;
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

const emptyForm = (categories: readonly string[]): FormState => ({
  category: categories[0] ?? "",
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
  onViewImage,
}: {
  finding: Finding;
  onDelete: () => void;
  onViewImage: (src: string, alt: string) => void;
}) {
  const images = finding.images ?? [];
  return (
    <tr className="border-b border-slate-100 last:border-0 align-top">
      <td className="px-3 py-2 text-slate-500 whitespace-nowrap">
        {finding.id}
      </td>
      <td className="px-3 py-2 text-slate-500 text-xs">{finding.category}</td>
      <td className="px-3 py-2">
        <p className="font-medium text-slate-900 text-sm">
          {finding.hazard_description}
        </p>
        {finding.location && (
          <p className="text-xs text-slate-500 mt-0.5">{finding.location}</p>
        )}
      </td>
      <td className="px-3 py-2 text-xs text-slate-600">
        {finding.persons_affected}
      </td>
      <td className="px-3 py-2 text-xs text-slate-600">
        {finding.existing_controls}
      </td>
      <td className="px-3 py-2 text-center whitespace-nowrap">
        <span
          className={`text-xs font-semibold ${riskColor(finding.current_risk.overall)}`}
        >
          {finding.current_risk.likelihood}/{finding.current_risk.severity}{" "}
          <span className="font-bold">
            {riskLabel(finding.current_risk.overall)}
          </span>
        </span>
      </td>
      <td className="px-3 py-2 text-xs text-slate-600">
        {finding.recommendations}
      </td>
      <td className="px-3 py-2 text-center whitespace-nowrap">
        <span
          className={`text-xs font-semibold ${riskColor(finding.residual_risk.overall)}`}
        >
          {finding.residual_risk.likelihood}/{finding.residual_risk.severity}{" "}
          <span className="font-bold">
            {riskLabel(finding.residual_risk.overall)}
          </span>
        </span>
      </td>
      <td className="px-3 py-2">
        <div className="flex flex-wrap gap-1">
          {images.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={p.id}
              src={p.data_url}
              alt={p.file_name}
              title={p.file_name}
              onClick={() => onViewImage(p.data_url, p.file_name)}
              className="w-14 h-10 object-cover rounded border border-slate-200 cursor-pointer hover:opacity-80 transition-opacity"
            />
          ))}
          {images.length === 0 && (
            <span className="text-xs text-slate-400 italic">None</span>
          )}
        </div>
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
  premises,
  categories,
  jobType,
  onAdd,
  onDelete,
}: {
  findings: Finding[];
  premises: Premises;
  categories: readonly string[];
  jobType: JobType;
  onAdd: (finding: Finding) => void;
  onDelete: (id: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm(categories));
  const [pendingExtractions, setPendingExtractions] = useState<{ id: string; fileName: string; status: "loading" | "empty" | "error"; message?: string }[]>([]);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleAddHazard(e: React.FormEvent) {
    e.preventDefault();

    const curOverall = riskOverall(form.cur_l, form.cur_s);
    const resOverall = riskOverall(form.res_l, form.res_s);

    const finding: Finding = {
      id: nextHazardRef(findings),
      category: form.category,
      location: form.location,
      hazard_description: form.hazard_description,
      persons_affected: form.persons_affected,
      existing_controls: form.existing_controls,
      current_risk: {
        likelihood: form.cur_l,
        severity: form.cur_s,
        overall: curOverall,
      },
      recommendations: form.recommendations,
      residual_risk: {
        likelihood: form.res_l,
        severity: form.res_s,
        overall: resOverall,
      },
      images: [],
    };

    onAdd(finding);
    setForm(emptyForm(categories));
    setShowForm(false);
  }

  function handleImageExtract(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    const pendingId = crypto.randomUUID();

    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = reader.result as string;
      setPendingExtractions((prev) => [...prev, { id: pendingId, fileName: file.name, status: "loading" }]);

      compressImage(rawDataUrl).then((dataUrl) => fetch("/api/extract-from-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data_url: dataUrl,
          premises: {
            name: premises.name,
            address: premises.address,
            use: premises.use,
            responsible_person: premises.responsible_person,
          },
          extract: "hazards",
          job_type: jobType,
        }),
      })
        .then((res) => {
          if (!res.ok) throw new Error("Extraction failed");
          return res.json();
        })
        .then((data: { findings: Omit<Finding, "id">[] }) => {
          if (!data.findings || data.findings.length === 0) {
            setPendingExtractions((prev) => prev.map((p) => p.id === pendingId ? { ...p, status: "empty" as const, message: "No hazards found in this image" } : p));
            return;
          }
          const groupNum = nextGroupRef(findings);
          data.findings.forEach((f, i) => {
            onAdd({
              ...f,
              id: `H-${groupNum}.${i}`,
              images: [{
                id: crypto.randomUUID(),
                file_name: file.name,
                data_url: dataUrl,
              }],
            });
          });
          setPendingExtractions((prev) => prev.filter((p) => p.id !== pendingId));
        })
        .catch((err) => {
          console.error("Hazard extraction error:", err);
          setPendingExtractions((prev) => prev.map((p) => p.id === pendingId ? { ...p, status: "error" as const, message: "Failed to extract hazards" } : p));
        }));
    };
    reader.readAsDataURL(file);
  }

  const formValid =
    form.hazard_description.trim() !== "" &&
    form.persons_affected.trim() !== "" &&
    form.recommendations.trim() !== "";

  return (
    <div>
      <div className="flex items-end justify-between mb-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-500 mb-1.5">
            Hazards
            {findings.length > 0 && (
              <span className="ml-2 font-normal text-neutral-400 normal-case tracking-normal">
                {findings.length}
              </span>
            )}
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            What we found on site
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageExtract}
          />
          <button
            onClick={() => imageInputRef.current?.click()}
            className="bg-night text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-neutral-800 transition-colors inline-flex items-center gap-1.5"
          >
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
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            From image
          </button>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="border border-neutral-300 text-neutral-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-neutral-50 transition-colors"
            >
              Add manually
            </button>
          )}
        </div>
      </div>

      {(findings.length > 0 || pendingExtractions.length > 0) ? (
        <div className="bg-white border border-neutral-200/80 rounded-2xl overflow-x-auto mb-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">
                  Ref
                </th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Hazard / Location
                </th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Persons
                </th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Controls
                </th>
                <th className="px-3 py-2.5 text-center text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">
                  Current
                </th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Recommendations
                </th>
                <th className="px-3 py-2.5 text-center text-xs font-medium text-slate-500 uppercase tracking-wider whitespace-nowrap">
                  Residual
                </th>
                <th className="px-3 py-2.5 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-32">
                  Images
                </th>
                <th className="px-3 py-2.5 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {findings.map((f) => (
                <HazardRow
                  key={f.id}
                  finding={f}
                  onDelete={() => onDelete(f.id)}
                  onViewImage={(src, alt) => setLightbox({ src, alt })}
                />
              ))}
              {pendingExtractions.map((p) => (
                <tr key={p.id} className={`border-b border-slate-100 last:border-0 align-top ${p.status === "empty" || p.status === "error" ? "bg-red-50" : ""}`}>
                  <td className="px-3 py-2">
                    {p.status === "loading" ? (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-300 border-t-slate-600 animate-spin" />
                    ) : p.status === "error" ? (
                      <span className="text-red-500 text-sm">!</span>
                    ) : (
                      <span className="text-slate-400 text-sm">&mdash;</span>
                    )}
                  </td>
                  <td colSpan={8} className="px-3 py-2">
                    <span className={`text-sm italic ${p.status === "error" ? "text-red-500" : "text-slate-400"}`}>
                      {p.status === "loading" ? `Extracting hazards from ${p.fileName}...` : p.message}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right">
                    {p.status !== "loading" && (
                      <button
                        onClick={() => setPendingExtractions((prev) => prev.filter((x) => x.id !== p.id))}
                        className="text-slate-400 hover:text-red-600 text-xs transition-colors"
                        title="Dismiss"
                      >
                        x
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !showForm && (
          <div className="rounded-3xl border border-dashed border-neutral-300 bg-white/60 p-12 text-center mb-6">
            <p className="text-ink text-base font-medium">
              No hazards recorded yet
            </p>
            <p className="text-neutral-500 text-sm mt-1.5">
              Add hazards manually or generate them from images.
            </p>
          </div>
        )
      )}

      {showForm && (
        <form
          onSubmit={handleAddHazard}
          className="bg-white border border-neutral-200/80 rounded-2xl p-6 mb-6"
        >
          <h3 className="text-sm font-semibold text-slate-900 mb-4">
            New Hazard
          </h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Location
              </label>
              <input
                type="text"
                placeholder="e.g. 3rd floor corridor"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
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
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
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
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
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
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Current Risk Rating
              </label>
              <div className="flex gap-4 items-end">
                <RiskSelect
                  label="Likelihood"
                  value={form.cur_l}
                  onChange={(v) => update("cur_l", v)}
                />
                <RiskSelect
                  label="Severity"
                  value={form.cur_s}
                  onChange={(v) => update("cur_s", v)}
                />
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500">Overall</span>
                  <span
                    className={`text-sm font-bold py-1 ${riskColor(riskOverall(form.cur_l, form.cur_s))}`}
                  >
                    {riskLabel(riskOverall(form.cur_l, form.cur_s))} (
                    {riskOverall(form.cur_l, form.cur_s)})
                  </span>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Residual Risk Rating
              </label>
              <div className="flex gap-4 items-end">
                <RiskSelect
                  label="Likelihood"
                  value={form.res_l}
                  onChange={(v) => update("res_l", v)}
                />
                <RiskSelect
                  label="Severity"
                  value={form.res_s}
                  onChange={(v) => update("res_s", v)}
                />
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500">Overall</span>
                  <span
                    className={`text-sm font-bold py-1 ${riskColor(riskOverall(form.res_l, form.res_s))}`}
                  >
                    {riskLabel(riskOverall(form.res_l, form.res_s))} (
                    {riskOverall(form.res_l, form.res_s)})
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Additional Control Measures Recommended{" "}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              value={form.recommendations}
              onChange={(e) => update("recommendations", e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={!formValid}
              className="bg-night text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Save hazard
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(emptyForm(categories));
              }}
              className="border border-neutral-300 text-neutral-700 px-5 py-2.5 rounded-full text-sm font-medium hover:bg-neutral-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          alt={lightbox.alt}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
