"use client";

import { PremisesDetails } from "@/lib/types";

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

export default function PremisesDetailsForm({
  details,
  onChange,
}: {
  details: PremisesDetails;
  onChange: (fields: Partial<PremisesDetails>) => void;
}) {
  const f = <K extends keyof PremisesDetails>(key: K) =>
    (v: string) => onChange({ [key]: v } as Partial<PremisesDetails>);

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
        </div>
      </section>
    </div>
  );
}
