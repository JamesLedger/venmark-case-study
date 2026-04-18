"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";

export default function NewPremisesPage() {
  const router = useRouter();
  const { createPremises } = useApp();

  const [form, setForm] = useState({
    name: "",
    address: "",
    use: "Purpose-built block of flats",
    responsible_person: "",
  });

  const allFilled = Object.values(form).every((v) => v.trim() !== "");

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!allFilled) return;
    const id = createPremises(form);
    router.push(`/project/jobs?id=${id}`);
  }

  const fields: { key: keyof typeof form; label: string }[] = [
    { key: "name", label: "Premises Name" },
    { key: "address", label: "Address" },
    { key: "use", label: "Premises Use" },
    { key: "responsible_person", label: "Responsible Person" },
  ];

  return (
    <main className="flex-1 flex items-start justify-center pt-12">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 max-w-lg w-full"
      >
        <h1 className="text-lg font-semibold text-slate-900 mb-6">
          New Premises
        </h1>
        <div className="space-y-4">
          {fields.map(({ key, label }) => (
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
                  type="text"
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
          Create Premises
        </button>
      </form>
    </main>
  );
}
