"use client";

import { useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/context";
import { CATEGORIES, Finding } from "@/lib/types";
import FindingsTable from "@/components/FindingsTable";
import CompletenessCheck from "@/components/CompletenessCheck";

export default function ReportPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentPremises, currentJob, selectJobById } = useApp();

  const paramId = searchParams.get("id");

  useEffect(() => {
    if (paramId) {
      selectJobById(paramId);
    } else if (!currentPremises || !currentJob) {
      router.replace("/");
    }
  }, [paramId, selectJobById, currentPremises, currentJob, router]);

  const findingsByCategory = useMemo(() => {
    const map = new Map<string, Finding[]>();
    if (!currentJob) return map;
    for (const finding of currentJob.findings) {
      const existing = map.get(finding.category) || [];
      existing.push(finding);
      map.set(finding.category, existing);
    }
    for (const photo of currentJob.photos) {
      if (!photo.analysis) continue;
      for (const finding of photo.analysis.findings) {
        const existing = map.get(finding.category) || [];
        existing.push(finding);
        map.set(finding.category, existing);
      }
    }
    return map;
  }, [currentJob]);

  const coveredCategories = useMemo(() => {
    const set = new Set<string>();
    if (!currentJob) return set;
    for (const finding of currentJob.findings) {
      set.add(finding.category);
    }
    for (const photo of currentJob.photos) {
      if (!photo.analysis) continue;
      for (const cat of photo.analysis.categories_addressed) {
        set.add(cat);
      }
    }
    return set;
  }, [currentJob]);

  const photoFindings = useMemo(() => {
    const map = new Map<string, string[]>();
    if (!currentJob) return map;
    for (const photo of currentJob.photos) {
      if (!photo.analysis) continue;
      map.set(
        photo.id,
        photo.analysis.findings.map((f) => f.id)
      );
    }
    return map;
  }, [currentJob]);

  if (!currentPremises || !currentJob || currentJob.status !== "ready") return null;

  return (
    <main className="w-full max-w-7xl mx-auto px-8 py-8">
      {/* Print button */}
      <div className="no-print mb-6 flex gap-3">
        <button
          onClick={() => window.print()}
          className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          Print / Save as PDF
        </button>
        <button
          onClick={() => router.push(`/project/job/photos?id=${currentJob.id}`)}
          className="border border-slate-300 text-slate-700 px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-50 transition-colors"
        >
          Back to Photos
        </button>
      </div>

      {/* Cover Block */}
      <div className="border-b-2 border-slate-800 pb-6 mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">
          Fire Risk Assessment Report
        </h1>
        <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
          <span className="text-slate-500">Premises:</span>
          <span className="font-medium">{currentPremises.name}</span>
          <span className="text-slate-500">Address:</span>
          <span className="font-medium">{currentPremises.address}</span>
          <span className="text-slate-500">Assessment Date:</span>
          <span className="font-medium">{currentJob.assessment_date}</span>
          <span className="text-slate-500">Assessor:</span>
          <span className="font-medium">{currentJob.assessor_name}</span>
        </div>
      </div>

      {/* Section A: Risk Assessment Details */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-slate-900 mb-3">
          Section A: Risk Assessment Details
        </h2>
        <table className="w-full text-sm border-collapse border border-slate-300">
          <tbody>
            {[
              ["Premises Name", currentPremises.name],
              ["Address", currentPremises.address],
              ["Premises Use", currentPremises.use],
              ["Responsible Person", currentPremises.responsible_person],
              ["Assessment Date", currentJob.assessment_date],
              ["Assessor Name", currentJob.assessor_name],
            ].map(([label, value]) => (
              <tr key={label}>
                <td className="border border-slate-300 px-3 py-2 font-medium bg-slate-50 w-48">
                  {label}
                </td>
                <td className="border border-slate-300 px-3 py-2">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Section B: Findings */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-slate-900 mb-3">
          Section B: Findings
        </h2>
        {CATEGORIES.filter((cat) => findingsByCategory.has(cat)).map((cat) => (
          <FindingsTable
            key={cat}
            category={cat}
            findings={findingsByCategory.get(cat)!}
          />
        ))}
        {findingsByCategory.size === 0 && (
          <p className="text-sm text-slate-500 italic">No findings recorded.</p>
        )}
      </section>

      {/* Section C: Completeness Check */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-slate-900 mb-3">
          Section C: Completeness Check
        </h2>
        <CompletenessCheck coveredCategories={coveredCategories} />
      </section>

      {/* Section D: Photographic Evidence */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-slate-900 mb-3">
          Section D: Photographic Evidence
        </h2>
        <div className="space-y-6">
          {currentJob.photos.map((photo) => (
            <div
              key={photo.id}
              className="border border-slate-200 rounded-lg p-4 break-inside-avoid"
            >
              <div className="flex gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.data_url}
                  alt={photo.file_name}
                  className="w-48 h-32 object-cover rounded"
                />
                <div className="flex-1 text-sm space-y-1">
                  <p>
                    <span className="font-medium">File:</span> {photo.file_name}
                  </p>
                  {photo.location_hint && (
                    <p>
                      <span className="font-medium">Location:</span>{" "}
                      {photo.location_hint}
                    </p>
                  )}
                  {photo.analysis && (
                    <>
                      <p>
                        <span className="font-medium">Description:</span>{" "}
                        {photo.analysis.image_description}
                      </p>
                      {(photoFindings.get(photo.id)?.length ?? 0) > 0 && (
                        <p>
                          <span className="font-medium">Finding IDs:</span>{" "}
                          {photoFindings.get(photo.id)!.join(", ")}
                        </p>
                      )}
                    </>
                  )}
                  {photo.error && (
                    <p className="text-red-600">
                      <span className="font-medium">Error:</span> {photo.error}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
