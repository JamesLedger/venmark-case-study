"use client";

import { useRef } from "react";
import { MeasurePhoto, PremisesDetails } from "@/lib/types";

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

export default function PremisesDetailsForm({
  details,
  onChange,
  headerImage,
  onHeaderImageChange,
}: {
  details: PremisesDetails;
  onChange: (fields: Partial<PremisesDetails>) => void;
  headerImage: MeasurePhoto | null;
  onHeaderImageChange: (image: MeasurePhoto | null) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const f = <K extends keyof PremisesDetails>(key: K) =>
    (v: string) => onChange({ [key]: v } as Partial<PremisesDetails>);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onHeaderImageChange({
        id: crypto.randomUUID(),
        file_name: file.name,
        data_url: reader.result as string,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <div className="space-y-6 pt-4">
      <section>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Header Image</h3>
        <p className="text-xs text-slate-500 mb-3">Used on the report cover page.</p>
        <div className="flex items-start gap-4">
          {headerImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={headerImage.data_url}
              alt={headerImage.file_name}
              className="w-48 h-32 object-cover rounded border border-slate-300"
            />
          ) : (
            <div className="w-48 h-32 flex items-center justify-center rounded border border-dashed border-slate-300 text-xs text-slate-400">
              No image
            </div>
          )}
          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-night text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-neutral-800 transition-colors"
            >
              {headerImage ? "Replace image" : "Upload image"}
            </button>
            {headerImage && (
              <button
                type="button"
                onClick={() => onHeaderImageChange(null)}
                className="border border-neutral-300 text-neutral-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-neutral-50 transition-colors"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </section>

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
