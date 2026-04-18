"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import {
  CATEGORIES,
  Finding,
  JobDetails,
  Measure,
  MeasurePhoto,
  Photo,
  RiskRating,
  JOB_TYPE_LABELS,
  WORKFLOW_STATUS_LABELS,
  WORKFLOW_STATUS_COLORS,
  WorkflowStatus,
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

// --- Measures in Place ---

function MeasuresSection({
  measures,
  photos,
  onAdd,
  onUpdate,
  onAddPhoto,
  onRemovePhoto,
  onDelete,
}: {
  measures: Measure[];
  photos: Photo[];
  onAdd: (description: string, photo_ids: string[]) => void;
  onUpdate: (id: string, fields: Partial<Pick<Measure, "description" | "photo_ids" | "photos">>) => void;
  onAddPhoto: (measureId: string, photo: MeasurePhoto) => void;
  onRemovePhoto: (measureId: string, photoId: string) => void;
  onDelete: (id: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [description, setDescription] = useState("");
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    onAdd(description.trim(), selectedPhotoIds);
    setDescription("");
    setSelectedPhotoIds([]);
    setShowForm(false);
  }

  function togglePhoto(id: string) {
    setSelectedPhotoIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  const photoMap = new Map(photos.map((p) => [p.id, p]));

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Measures in Place
          {measures.length > 0 && (
            <span className="ml-2 text-sm font-normal text-slate-500">({measures.length})</span>
          )}
        </h2>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-slate-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            Add measure
          </button>
        )}
      </div>

      {/* Existing measures */}
      {measures.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-2.5 text-left font-medium text-slate-600">Description and Locations</th>
                <th className="px-4 py-2.5 text-left font-medium text-slate-600 w-48">Photographs</th>
                <th className="px-4 py-2.5 w-8"></th>
              </tr>
            </thead>
            <tbody>
              {measures.map((m) => (
                <MeasureRow
                  key={m.id}
                  measure={m}
                  photoMap={photoMap}
                  onUpdate={onUpdate}
                  onAddPhoto={onAddPhoto}
                  onRemovePhoto={onRemovePhoto}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-slate-200 rounded-lg p-5 mb-4"
        >
          <h3 className="text-sm font-semibold text-slate-900 mb-3">New Measure</h3>
          <div className="mb-4">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Description and Location <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Category L5 detection and warning system covering the bin store and plant room:&#10; • Control panel located in the plant room&#10; • Detection in the plant room and bin store"
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            />
          </div>
          {photos.length > 0 && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-slate-700 mb-2">Link Photographs</label>
              <div className="flex flex-wrap gap-2">
                {photos.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePhoto(p.id)}
                    className={`flex items-center gap-1.5 border rounded px-2 py-1 text-xs transition-colors ${
                      selectedPhotoIds.includes(p.id)
                        ? "border-slate-800 bg-slate-800 text-white"
                        : "border-slate-300 text-slate-600 hover:border-slate-500"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.data_url} alt="" className="w-6 h-6 object-cover rounded" />
                    {p.file_name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={!description.trim()}
              className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Save measure
            </button>
            <button
              type="button"
              onClick={() => { setShowForm(false); setDescription(""); setSelectedPhotoIds([]); }}
              className="border border-slate-300 text-slate-700 px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {!showForm && measures.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center mb-4">
          <p className="text-slate-500 text-sm">No measures recorded yet.</p>
        </div>
      )}
    </div>
  );
}

function MeasureRow({
  measure,
  photoMap,
  onUpdate,
  onAddPhoto,
  onRemovePhoto,
  onDelete,
}: {
  measure: Measure;
  photoMap: Map<string, Photo>;
  onUpdate: (id: string, fields: Partial<Pick<Measure, "description" | "photo_ids" | "photos">>) => void;
  onAddPhoto: (measureId: string, photo: MeasurePhoto) => void;
  onRemovePhoto: (measureId: string, photoId: string) => void;
  onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(measure.description);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function save() {
    onUpdate(measure.id, { description: draft.trim() });
    setEditing(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        onAddPhoto(measure.id, {
          id: crypto.randomUUID(),
          file_name: file.name,
          data_url: reader.result as string,
        });
      };
      reader.readAsDataURL(file);
    });
    // reset so the same file can be re-uploaded if needed
    e.target.value = "";
  }

  const directPhotos = measure.photos ?? [];
  const linkedPhotos = measure.photo_ids.map((id) => photoMap.get(id)).filter(Boolean) as Photo[];
  const hasAnyPhoto = directPhotos.length > 0 || linkedPhotos.length > 0;

  return (
    <tr className="border-b border-slate-100 last:border-0 align-top">
      <td className="px-4 py-3">
        {editing ? (
          <div className="flex flex-col gap-2">
            <textarea
              rows={4}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="w-full border border-slate-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-slate-400"
            />
            <div className="flex gap-2">
              <button onClick={save} className="text-xs bg-slate-800 text-white px-3 py-1 rounded hover:bg-slate-700 transition-colors">Save</button>
              <button onClick={() => { setEditing(false); setDraft(measure.description); }} className="text-xs border border-slate-300 text-slate-600 px-3 py-1 rounded hover:bg-slate-50 transition-colors">Cancel</button>
            </div>
          </div>
        ) : (
          <p
            onClick={() => setEditing(true)}
            className="text-sm text-slate-800 whitespace-pre-wrap cursor-text hover:bg-slate-50 rounded px-1 -mx-1 transition-colors"
            title="Click to edit"
          >
            {measure.description}
          </p>
        )}
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1 mb-2">
          {/* Directly uploaded photos */}
          {directPhotos.map((p) => (
            <div key={p.id} className="relative group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.data_url}
                alt={p.file_name}
                title={p.file_name}
                className="w-14 h-10 object-cover rounded border border-slate-200"
              />
              <button
                onClick={() => onRemovePhoto(measure.id, p.id)}
                className="absolute -top-1 -right-1 hidden group-hover:flex items-center justify-center w-4 h-4 bg-red-600 text-white rounded-full text-xs leading-none"
                title="Remove photo"
              >
                ×
              </button>
            </div>
          ))}
          {/* Linked job photos */}
          {linkedPhotos.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={p.id}
              src={p.data_url}
              alt={p.file_name}
              title={`${p.file_name} (linked)`}
              className="w-14 h-10 object-cover rounded border border-slate-200 opacity-75"
            />
          ))}
          {!hasAnyPhoto && (
            <span className="text-xs text-slate-400 italic">None</span>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-xs border border-slate-300 text-slate-600 px-2 py-1 rounded hover:bg-slate-50 transition-colors"
        >
          + Upload photo
        </button>
      </td>
      <td className="px-4 py-3 text-right">
        <button
          onClick={() => onDelete(measure.id)}
          className="text-slate-400 hover:text-red-600 text-xs transition-colors"
          title="Delete measure"
        >
          x
        </button>
      </td>
    </tr>
  );
}

// --- Assessment details form ---

function Field({
  label,
  value,
  onChange,
  multiline = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  hint?: string;
}) {
  const base =
    "w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400";
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1">{label}</label>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={hint}
          className={base}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={hint}
          className={base}
        />
      )}
    </div>
  );
}

function DetailsForm({
  details,
  onChange,
}: {
  details: JobDetails;
  onChange: (fields: Partial<JobDetails>) => void;
}) {
  const f = <K extends keyof JobDetails>(key: K) =>
    (v: string) => onChange({ [key]: v } as Partial<JobDetails>);

  return (
    <div className="space-y-6 pt-4">
      {/* Building */}
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Building</h3>
        <Field label="Property Description" value={details.property_description} onChange={f("property_description")} multiline hint="Construction, floors, number of units…" />
      </section>

      {/* Client */}
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Client</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Client Name" value={details.client_name} onChange={f("client_name")} />
          <Field label="Contact Name" value={details.contact_name} onChange={f("contact_name")} />
          <Field label="Contact Telephone" value={details.contact_telephone} onChange={f("contact_telephone")} />
        </div>
        <div className="mt-4">
          <Field label="Client Address" value={details.client_address} onChange={f("client_address")} multiline />
        </div>
      </section>

      {/* Report dates & authoring */}
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Report</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Date of Report Completion" value={details.date_of_report_completion} onChange={f("date_of_report_completion")} hint="DD/MM/YYYY" />
          <Field label="Date of QA" value={details.date_of_qa} onChange={f("date_of_qa")} hint="DD/MM/YYYY" />
          <Field label="Date of Issue" value={details.date_of_issue} onChange={f("date_of_issue")} hint="DD/MM/YYYY" />
          <Field label="Recommended Review Date" value={details.review_date} onChange={f("review_date")} hint="DD/MM/YYYY" />
          <Field label="QA Name(s)" value={details.qa_name} onChange={f("qa_name")} />
          <Field label="Report Validated By" value={details.report_validated_by} onChange={f("report_validated_by")} />
          <Field label="Report Company" value={details.report_company} onChange={f("report_company")} />
        </div>
      </section>

      {/* Assessment context */}
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Assessment Context</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Categories of Persons" value={details.categories_of_persons} onChange={f("categories_of_persons")} hint="e.g. Residents, Staff, Visitors, Contractors" />
          <Field label="Approximate Sleeping Numbers" value={details.approximate_sleeping_numbers} onChange={f("approximate_sleeping_numbers")} />
          <Field label="Fire Response Policy" value={details.fire_response_policy} onChange={f("fire_response_policy")} hint="e.g. Stay Put / Simultaneous Evacuation" />
          <Field label="Assembly Point" value={details.assembly_point} onChange={f("assembly_point")} />
          <Field label="Fire Loss Experience" value={details.fire_loss_experience} onChange={f("fire_loss_experience")} />
        </div>
        <div className="mt-4 space-y-4">
          <Field label="Special Consideration Groups" value={details.special_consideration_groups} onChange={f("special_consideration_groups")} multiline hint="Disabled persons, mobility issues, etc." />
          <Field label="Existing Fire Measures" value={details.existing_fire_measures} onChange={f("existing_fire_measures")} multiline hint="Detection systems, suppression, emergency lighting, escape routes…" />
        </div>
      </section>
    </div>
  );
}

// --- Page ---
export default function JobPage() {
  const router = useRouter();
  const { currentPremises, currentJob, addFinding, deleteFinding, setWorkflowStatus, updateJobDetails, addMeasure, updateMeasure, addMeasurePhoto, removeMeasurePhoto, deleteMeasure } = useApp();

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
          <span className={`inline-flex items-center rounded px-1 ${WORKFLOW_STATUS_COLORS[currentJob.workflow_status]}`}>
            <select
              value={currentJob.workflow_status}
              onChange={(e) => setWorkflowStatus(currentJob.id, e.target.value as WorkflowStatus)}
              className="bg-transparent text-xs font-medium py-0.5 pr-1 cursor-pointer focus:outline-none"
            >
              {(Object.keys(WORKFLOW_STATUS_LABELS) as WorkflowStatus[]).map((s) => (
                <option key={s} value={s}>{WORKFLOW_STATUS_LABELS[s]}</option>
              ))}
            </select>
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

      {/* Assessment Details */}
      <details className="bg-white border border-slate-200 rounded-lg mb-6 group">
        <summary className="px-5 py-3.5 text-sm font-semibold text-slate-900 cursor-pointer select-none list-none flex items-center justify-between">
          Assessment Details
          <span className="text-slate-400 text-xs group-open:rotate-180 transition-transform">▼</span>
        </summary>
        <div className="px-5 pb-5 border-t border-slate-100">
          <DetailsForm details={currentJob.details} onChange={updateJobDetails} />
        </div>
      </details>

      {/* Measures in Place */}
      <div className="mb-6">
        <MeasuresSection
          measures={currentJob.measures}
          photos={currentJob.photos}
          onAdd={addMeasure}
          onUpdate={updateMeasure}
          onAddPhoto={addMeasurePhoto}
          onRemovePhoto={removeMeasurePhoto}
          onDelete={deleteMeasure}
        />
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
