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
    "w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors";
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
    </div>
  );
}
