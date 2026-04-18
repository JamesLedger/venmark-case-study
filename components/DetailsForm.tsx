"use client";

import { JobDetails } from "@/lib/types";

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

export default function DetailsForm({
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
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Building</h3>
        <Field label="Property Description" value={details.property_description} onChange={f("property_description")} multiline hint="Construction, floors, number of units…" />
      </section>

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
