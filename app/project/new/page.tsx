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
    use: "",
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

  const fields: { key: keyof typeof form; label: string; hint?: string }[] = [
    { key: "name", label: "Premises name", hint: "e.g. Nobel House" },
    { key: "address", label: "Address" },
    { key: "use", label: "Premises use", hint: "e.g. Residential flats" },
    { key: "responsible_person", label: "Responsible person" },
  ];

  return (
    <main className="flex-1 flex items-start justify-center pt-20 pb-24 px-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-neutral-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-10 max-w-xl w-full"
      >
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-neutral-500 mb-2">
          New premises
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-ink mb-8">
          Tell us about the property
        </h1>

        <div className="space-y-5">
          {fields.map(({ key, label, hint }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                {label}
              </label>
              {key === "address" ? (
                <textarea
                  value={form[key]}
                  onChange={(e) => update(key, e.target.value)}
                  rows={3}
                  placeholder={hint}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
                />
              ) : (
                <input
                  type="text"
                  value={form[key]}
                  onChange={(e) => update(key, e.target.value)}
                  placeholder={hint}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:bg-white focus:border-neutral-400 transition-colors"
                />
              )}
            </div>
          ))}
        </div>
        <button
          type="submit"
          disabled={!allFilled}
          className="mt-8 w-full bg-night text-white px-5 py-3 rounded-full text-sm font-semibold hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Create premises
        </button>
      </form>
    </main>
  );
}
