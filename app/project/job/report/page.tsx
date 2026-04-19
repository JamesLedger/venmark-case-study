"use client";

import { useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/context";
import { CATEGORIES, Finding, JOB_TYPE_LABELS, MeasurePhoto } from "@/lib/types";
import { riskColor, riskLabel } from "@/lib/risk";
import FindingsTable from "@/components/FindingsTable";

function lsLabel(n: number) {
  if (n <= 2) return "L";
  if (n <= 3) return "M";
  return "H";
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <tr className="align-top">
      <td className="border border-slate-400 px-3 py-2 font-semibold bg-slate-800 text-white w-64">
        {label}
      </td>
      <td className="border border-slate-400 px-3 py-2 whitespace-pre-wrap">
        {children || <span className="text-slate-300">—</span>}
      </td>
    </tr>
  );
}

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
    return map;
  }, [currentJob]);

  const evidencePhotos = useMemo(() => {
    const photos: { src: MeasurePhoto; caption: string }[] = [];
    if (!currentJob) return photos;
    for (const f of currentJob.findings) {
      for (const img of f.images ?? []) {
        photos.push({
          src: img,
          caption: `${f.id} — ${f.hazard_description}`,
        });
      }
    }
    for (const m of currentJob.measures) {
      for (const img of m.photos ?? []) {
        photos.push({
          src: img,
          caption: `${m.ref} — ${m.description}`,
        });
      }
    }
    return photos;
  }, [currentJob]);

  if (!currentPremises || !currentJob) return null;

  const pd = currentPremises.details;
  const jd = currentJob.details;

  const orderedCategories = CATEGORIES.filter((c) => findingsByCategory.has(c));

  return (
    <main className="w-full max-w-5xl mx-auto px-8 py-8 print:max-w-full print:px-0 print:py-0">
      {/* Print button */}
      <div className="no-print mb-6 flex gap-3">
        <button
          onClick={() => window.print()}
          className="bg-slate-800 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
        >
          Print / Save as PDF
        </button>
      </div>

      {/* Cover */}
      <section className="mb-12 print:break-after-page min-h-[60vh] flex flex-col items-center justify-center border-2 border-slate-800 p-10">
        <h1 className="text-3xl font-bold text-slate-900 underline underline-offset-4 mb-10 text-center">
          {JOB_TYPE_LABELS[currentJob.type]} Risk Assessment Report
        </h1>
        <div className="text-center text-lg font-semibold text-slate-900 whitespace-pre-line mb-6">
          {currentPremises.name}
          {"\n"}
          {currentPremises.address}
        </div>
        <div className="text-center text-base font-medium text-slate-800 mb-2">
          Date: {currentJob.assessment_date || "—"}
        </div>
        <div className="text-center text-sm text-slate-600 mt-6">
          Assessor: {currentJob.assessor_name}
        </div>
      </section>

      {/* Contents */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-xl font-bold text-slate-900 mb-6">CONTENTS</h2>
        <ul className="space-y-3 text-sm">
          <li><span className="font-semibold">Section A:</span> Risk Assessment Details</li>
          <li>
            <span className="font-semibold">Section B:</span> Introduction
            <ol className="list-decimal ml-10 mt-1 space-y-0.5 text-slate-700">
              <li>Purpose of the assessment</li>
              <li>Assessment scope</li>
              <li>Legal relations</li>
              <li>Approach adopted</li>
            </ol>
          </li>
          <li>
            <span className="font-semibold">Section C:</span> Assessment of Identified Risks &amp; Recommended Actions
            <ul className="list-disc ml-10 mt-1 space-y-0.5 text-slate-700">
              <li>Assessment ratings guide</li>
              <li>Record of significant findings &amp; action plan</li>
            </ul>
          </li>
          <li><span className="font-semibold">Section D:</span> Photographic Evidence of Significant Findings</li>
          <li><span className="font-semibold">Section E:</span> Appendices</li>
        </ul>
      </section>

      {/* Section A */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Section A: Risk Assessment Details</h2>
        <table className="w-full text-sm border-collapse border border-slate-400">
          <tbody>
            <Row label="Type of Assessment">{JOB_TYPE_LABELS[currentJob.type]} Risk Assessment</Row>
            <Row label="Address of Property">
              <span className="font-medium">{currentPremises.name}</span>
              {"\n"}
              {currentPremises.address}
            </Row>
            <Row label="Property Description">{pd.property_description}</Row>
            <Row label="Client">
              {pd.client_name}
              {pd.client_address && `\n${pd.client_address}`}
            </Row>
            <Row label="Contact Name">{pd.contact_name}</Row>
            <Row label="Contact Telephone Number">{pd.contact_telephone}</Row>
            <Row label="Date of Assessment">{currentJob.assessment_date}</Row>
            <Row label="Date of Report Completion">{jd.date_of_report_completion}</Row>
            <Row label="Date of QA">{jd.date_of_qa}</Row>
            <Row label="QA Name">{jd.qa_name}</Row>
            <Row label="Date of Issue">{jd.date_of_issue}</Row>
            <Row label="Categories of persons considered by the assessment">
              {pd.categories_of_persons}
            </Row>
            <Row label="Approximate total numbers known to sleep at the premises">
              {pd.approximate_sleeping_numbers}
            </Row>
            <Row label="Groups given special consideration">
              {pd.special_consideration_groups}
            </Row>
            <Row label="Fire Response Policy">{pd.fire_response_policy}</Row>
            <Row label="Details of existing fire detection, warning, mitigation and escape measures">
              {currentJob.measures.length > 0 ? (
                <ul className="list-disc ml-5 space-y-1">
                  {currentJob.measures.map((m) => (
                    <li key={m.id}>{m.description}</li>
                  ))}
                </ul>
              ) : (
                ""
              )}
            </Row>
            <Row label="Designated Fire Evacuation Assembly Point">
              {pd.assembly_point}
            </Row>
            <Row label="Fire Loss Experience">{pd.fire_loss_experience}</Row>
            <Row label="Prepared by">{currentJob.assessor_name}</Row>
            <Row label="Report Validated by">{jd.report_validated_by}</Row>
            <Row label="Report by">{jd.report_company}</Row>
            <Row label="Premises Use">{currentPremises.use}</Row>
            <Row label="Responsible Person">{currentPremises.responsible_person}</Row>
            <Row label="Recommend Review Date">{jd.review_date}</Row>
          </tbody>
        </table>
      </section>

      {/* Section B */}
      <section className="mb-12 print:break-after-page text-sm space-y-6">
        <h2 className="text-xl font-bold text-slate-900">Section B: Introduction</h2>

        <div>
          <h3 className="font-semibold text-slate-900 mb-2">1. Purpose of the assessment</h3>
          <p className="text-slate-700 leading-relaxed">
            This Fire Risk Assessment has been undertaken in order to achieve an
            organised and methodical examination of the premises and the current
            management arrangements that have a bearing on the likelihood that a
            fire could start and cause harm to those in and around the premises.
          </p>
          <ul className="list-disc ml-6 mt-2 space-y-1 text-slate-700">
            <li>To identify all significant fire hazards which may present a risk to life on the premises and those who may be affected.</li>
            <li>To consider the risk factors that have a bearing on the potential severity of each of the identified hazards.</li>
            <li>To decide upon the physical, engineered and procedural fire precautions and management controls that are necessary in order to ensure the safety of all people on premises so far as is reasonably practical.</li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-slate-900 mb-2">2. Assessment scope</h3>
          <p className="text-slate-700 leading-relaxed">
            The assessment is a non-intrusive inspection of measures to protect
            people from the consequences of a fire in the building and not
            specifically for protection of the property or business. No functional
            tests of equipment or systems have been carried out on site.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-900 mb-2">3. Legal relations</h3>
          <p className="text-slate-700 leading-relaxed">
            The assessment has been carried out and formally documented in
            accordance with the requirements of the Regulatory Reform (Fire
            Safety) Order 2005.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-slate-900 mb-2">4. Approach adopted</h3>
          <p className="text-slate-700 leading-relaxed">
            This report, while not replicating the format of the example pro
            forma included within PAS 79 – 2 2020, is intended to cover all of
            the aspects considered in PAS 79 to provide a suitable and
            sufficient Fire Risk Assessment.
          </p>
        </div>
      </section>

      {/* Section C */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-xl font-bold text-slate-900 mb-4">
          Section C: Assessment of Identified Risks &amp; Recommended Actions
        </h2>

        {/* Ratings guide */}
        <div className="mb-6 break-inside-avoid">
          <h3 className="font-semibold text-slate-900 mb-2">Assessment ratings guide</h3>
          <table className="w-full text-sm border-collapse border border-slate-400">
            <tbody>
              <tr>
                <td rowSpan={3} className="border border-slate-400 px-3 py-2 font-semibold bg-slate-800 text-white w-48 align-top">
                  Likelihood of Occurrence
                </td>
                <td className="border border-slate-400 px-3 py-1.5 font-semibold text-red-600 w-24">HIGH</td>
                <td className="border border-slate-400 px-3 py-1.5">Where it is highly likely that a fire will occur</td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-3 py-1.5 font-semibold text-amber-600">MEDIUM</td>
                <td className="border border-slate-400 px-3 py-1.5">Where there is clear potential for a fire to occur due to the issues observed</td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-3 py-1.5 font-semibold text-green-700">LOW</td>
                <td className="border border-slate-400 px-3 py-1.5">Where a fire is unlikely to occur</td>
              </tr>
              <tr>
                <td rowSpan={3} className="border border-slate-400 px-3 py-2 font-semibold bg-slate-800 text-white align-top">
                  Severity
                </td>
                <td className="border border-slate-400 px-3 py-1.5 font-semibold text-red-600">HIGH</td>
                <td className="border border-slate-400 px-3 py-1.5">Death or serious injury highly likely to occur if hazard is realised</td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-3 py-1.5 font-semibold text-amber-600">MEDIUM</td>
                <td className="border border-slate-400 px-3 py-1.5">Outbreak of fire could foreseeably result in serious injury or death</td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-3 py-1.5 font-semibold text-green-700">LOW</td>
                <td className="border border-slate-400 px-3 py-1.5">Significant potential for serious injury or death</td>
              </tr>
              <tr>
                <td rowSpan={3} className="border border-slate-400 px-3 py-2 font-semibold bg-slate-800 text-white align-top">
                  Overall Risk Assessment Rating
                </td>
                <td className="border border-slate-400 px-3 py-1.5 font-semibold text-red-600">HIGH</td>
                <td className="border border-slate-400 px-3 py-1.5">Significant risk(s) requiring urgent action</td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-3 py-1.5 font-semibold text-amber-600">MEDIUM</td>
                <td className="border border-slate-400 px-3 py-1.5">Area(s) of concern requiring essential action to be taken to reduce the risk</td>
              </tr>
              <tr>
                <td className="border border-slate-400 px-3 py-1.5 font-semibold text-green-700">LOW</td>
                <td className="border border-slate-400 px-3 py-1.5">No major additional fire precautions required. Maintain existing controls</td>
              </tr>
              <tr>
                <td colSpan={3} className="border border-slate-400 px-3 py-1.5 bg-slate-50 text-xs">
                  Abbreviations used in the action plan: <span className="font-semibold text-red-600">H</span>,{" "}
                  <span className="font-semibold text-amber-600">M</span>,{" "}
                  <span className="font-semibold text-green-700">L</span>. L = likelihood, S = severity, O = overall.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* All hazards — risk assessment detail table */}
        <h3 className="font-semibold text-slate-900 mb-2">Risk Assessment</h3>
        {currentJob.findings.length > 0 ? (
          <div className="mb-8 overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th className="border border-slate-400 px-2 py-1.5 text-left font-semibold w-20">ID</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-left font-semibold">Category</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-left font-semibold">Location</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-left font-semibold">Hazard Description</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-left font-semibold">Persons Affected</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-left font-semibold">Existing Controls</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-center font-semibold" colSpan={3}>
                    Current Risk
                    <div className="grid grid-cols-3 text-[10px] font-normal mt-0.5">
                      <span>L</span><span>S</span><span>O</span>
                    </div>
                  </th>
                  <th className="border border-slate-400 px-2 py-1.5 text-left font-semibold">Recommendations</th>
                  <th className="border border-slate-400 px-2 py-1.5 text-center font-semibold" colSpan={3}>
                    Residual Risk
                    <div className="grid grid-cols-3 text-[10px] font-normal mt-0.5">
                      <span>L</span><span>S</span><span>O</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {currentJob.findings.map((f) => (
                  <tr key={f.id} className="align-top">
                    <td className="border border-slate-400 px-2 py-1.5 font-medium">{f.id}</td>
                    <td className="border border-slate-400 px-2 py-1.5">{f.category}</td>
                    <td className="border border-slate-400 px-2 py-1.5">{f.location}</td>
                    <td className="border border-slate-400 px-2 py-1.5">{f.hazard_description}</td>
                    <td className="border border-slate-400 px-2 py-1.5">{f.persons_affected}</td>
                    <td className="border border-slate-400 px-2 py-1.5">{f.existing_controls || "None."}</td>
                    <td className="border border-slate-400 px-2 py-1.5 text-center">{lsLabel(f.current_risk.likelihood)}</td>
                    <td className="border border-slate-400 px-2 py-1.5 text-center">{lsLabel(f.current_risk.severity)}</td>
                    <td className={`border border-slate-400 px-2 py-1.5 text-center font-semibold ${riskColor(f.current_risk.overall)}`}>
                      {riskLabel(f.current_risk.overall)}
                    </td>
                    <td className="border border-slate-400 px-2 py-1.5">{f.recommendations}</td>
                    <td className="border border-slate-400 px-2 py-1.5 text-center">{lsLabel(f.residual_risk.likelihood)}</td>
                    <td className="border border-slate-400 px-2 py-1.5 text-center">{lsLabel(f.residual_risk.severity)}</td>
                    <td className={`border border-slate-400 px-2 py-1.5 text-center font-semibold ${riskColor(f.residual_risk.overall)}`}>
                      {riskLabel(f.residual_risk.overall)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic mb-8">No hazards recorded.</p>
        )}

        {/* Grouped by category — action plan */}
        <h3 className="font-semibold text-slate-900 mb-2">Record of significant findings &amp; action plan</h3>
        {orderedCategories.length > 0 ? (
          orderedCategories.map((cat, idx) => (
            <FindingsTable
              key={cat}
              category={cat}
              groupIndex={idx + 1}
              findings={findingsByCategory.get(cat)!}
            />
          ))
        ) : (
          <p className="text-sm text-slate-500 italic">No significant findings recorded.</p>
        )}
      </section>

      {/* Section D */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-xl font-bold text-slate-900 mb-4">
          Section D: Photographic Evidence of Significant Findings
        </h2>
        {evidencePhotos.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {evidencePhotos.map((p, i) => (
              <figure
                key={`${p.src.id}-${i}`}
                className="border border-slate-300 rounded p-3 break-inside-avoid"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src.data_url}
                  alt={p.src.file_name}
                  className="w-full h-48 object-cover rounded"
                />
                <figcaption className="text-xs text-slate-700 mt-2">
                  {p.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic">
            No photographs attached to findings or measures.
          </p>
        )}
      </section>

      {/* Section E */}
      <section>
        <h2 className="text-xl font-bold text-slate-900 mb-4">Section E: Appendices</h2>
        <ol className="list-[lower-roman] ml-6 space-y-1 text-sm text-slate-700">
          <li>Fire Equipment in Place in the Common Areas at the Time of the Assessment</li>
          <li>Fire Risk Assessment Inspection Criteria</li>
          <li>Emergency Evacuation Recommendations</li>
          <li>Assessment Review Record</li>
        </ol>
      </section>
    </main>
  );
}
