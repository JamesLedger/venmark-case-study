"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useJob } from "@/lib/context";
import { PremisesDetails } from "@/lib/types";

export default function NewJobPage() {
  const router = useRouter();
  const { setPremises } = useJob();

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState<PremisesDetails>({
    name: "",
    address: "",
    use: "Purpose-built block of flats",
    responsible_person: "",
    assessment_date: today,
    assessor_name: "James Ledger",
  });

  const allFilled = Object.values(form).every((v) => v.trim() !== "");

  function update(field: keyof PremisesDetails, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!allFilled) return;
    setPremises(form);
    router.push("/job/photos");
  }

  const fields: { key: keyof PremisesDetails; label: string; type?: string }[] = [
    { key: "name", label: "Premises Name" },
    { key: "address", label: "Address" },
    { key: "use", label: "Premises Use" },
    { key: "responsible_person", label: "Responsible Person" },
    { key: "assessment_date", label: "Assessment Date", type: "date" },
    { key: "assessor_name", label: "Assessor Name" },
  ];

  return (
    <main className="flex-1 flex items-start justify-center pt-12">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 max-w-lg w-full"
      >
        <h1 className="text-xl font-semibold text-slate-900 mb-6">
          Premises Details
        </h1>
        <div className="space-y-4">
          {fields.map(({ key, label, type }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {label}
              </label>
              {key === "address" ? (
                <textarea
                  value={form[key]}
                  onChange={(e) => update(key, e.target.value)}
                  rows={3}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                />
              ) : (
                <input
                  type={type || "text"}
                  value={form[key]}
                  onChange={(e) => update(key, e.target.value)}
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                />
              )}
            </div>
          ))}
        </div>
        <button
          type="submit"
          disabled={!allFilled}
          className="mt-6 w-full bg-slate-800 text-white px-4 py-2.5 rounded-md text-sm font-medium hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Continue to Photos
        </button>
      </form>
    </main>
  );
}
