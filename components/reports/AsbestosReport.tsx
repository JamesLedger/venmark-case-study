"use client";

import { useMemo } from "react";
import {
  ASBESTOS_CATEGORIES,
  Finding,
  Job,
  MeasurePhoto,
  Premises,
} from "@/lib/types";
import { riskColor, riskLabel } from "@/lib/risk";
import FindingsTable from "@/components/FindingsTable";
import { PrintButton, Row, SubHeading, lsLabel, riskWord } from "./shared";

export default function AsbestosReport({
  premises,
  job,
}: {
  premises: Premises;
  job: Job;
}) {
  const findingsByCategory = useMemo(() => {
    const map = new Map<string, Finding[]>();
    for (const finding of job.findings) {
      const existing = map.get(finding.category) || [];
      existing.push(finding);
      map.set(finding.category, existing);
    }
    return map;
  }, [job]);

  const evidencePhotos = useMemo(() => {
    const photos: { src: MeasurePhoto; ref: string; description: string }[] = [];
    for (const f of job.findings) {
      for (const img of f.images ?? []) {
        photos.push({
          src: img,
          ref: f.id,
          description: f.hazard_description,
        });
      }
    }
    return photos;
  }, [job]);

  const coverPhoto = premises.header_image;
  const pd = premises.details;
  const jd = job.details;

  const orderedCategories = ASBESTOS_CATEGORIES.filter((c) =>
    findingsByCategory.has(c),
  );

  const maxCurrent = job.findings.length
    ? Math.max(...job.findings.map((f) => f.current_risk.overall))
    : 0;
  const maxResidual = job.findings.length
    ? Math.max(...job.findings.map((f) => f.residual_risk.overall))
    : 0;

  const measuresWithPhotos = job.measures.filter(
    (m) => m.photos && m.photos.length > 0,
  );

  return (
    <main className="w-full max-w-5xl mx-auto px-8 py-8 print:max-w-full print:px-0 print:py-0">
      <PrintButton />

      {/* Cover */}
      <section className="mb-16 print:break-after-page min-h-[85vh] flex flex-col justify-between py-16">
        <div className="flex items-center gap-2.5 text-sm tracking-tight text-neutral-500">
          <span className="h-2 w-2 rounded-full bg-brand shadow-[0_0_14px_rgba(212,244,121,0.55)]" />
          <span className="font-semibold text-ink">venmark</span>
          <span className="text-neutral-300">·</span>
          <span>Asbestos Management Survey</span>
        </div>

        <div className="flex-1 flex flex-col justify-center">
          {coverPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverPhoto.data_url}
              alt={coverPhoto.file_name}
              className="w-full aspect-[16/9] object-cover rounded-2xl mb-12"
            />
          ) : (
            <div className="w-full aspect-[16/9] flex items-center justify-center rounded-2xl border border-dashed border-neutral-300 text-xs text-neutral-400 mb-12">
              No header image set for this premises
            </div>
          )}
          <p className="text-xs font-semibold tracking-[0.3em] uppercase text-neutral-500 mb-4">
            Asbestos Management Survey · HSG264
          </p>
          <h1 className="report-premises-name text-6xl font-semibold tracking-tight text-ink leading-[1.05]">
            {premises.name}
          </h1>
          <p className="text-xl text-neutral-500 mt-4 whitespace-pre-line">
            {premises.address}
          </p>
        </div>

        <div className="flex items-end justify-between pt-10 border-t border-neutral-200">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-neutral-400">Survey date</p>
            <p className="text-lg font-semibold text-ink mt-1 tabular-nums">
              {job.assessment_date || "—"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium tracking-widest uppercase text-neutral-400">Surveyor</p>
            <p className="text-lg font-semibold text-ink mt-1">
              {job.assessor_name}
            </p>
          </div>
        </div>
      </section>

      {/* Contents */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-2xl font-semibold tracking-tight text-ink mb-6">CONTENTS</h2>
        <ul className="space-y-3 text-sm">
          <li><span className="font-semibold">Section A:</span> Survey Details</li>
          <li>
            <span className="font-semibold">Section B:</span> Introduction
            <ol className="list-decimal ml-10 mt-1 space-y-0.5 text-slate-700">
              <li>Purpose of the survey</li>
              <li>Survey scope</li>
              <li>Legal relations</li>
              <li>Approach adopted</li>
            </ol>
          </li>
          <li>
            <span className="font-semibold">Section C:</span> Asbestos Register &amp; Recommended Actions
            <ul className="list-disc ml-10 mt-1 space-y-0.5 text-slate-700">
              <li>Findings overview</li>
              <li>Material &amp; priority assessment guide</li>
              <li>Asbestos register</li>
              <li>Findings grouped by product type</li>
              <li>Record of management actions taken</li>
            </ul>
          </li>
          <li><span className="font-semibold">Section D:</span> Photographic Evidence of Asbestos Findings</li>
          <li>
            <span className="font-semibold">Section E:</span> Appendices
            <ol className="list-[lower-roman] ml-10 mt-1 space-y-0.5 text-slate-700">
              <li>Asbestos Management Controls Observed on Site</li>
              <li>Asbestos Survey Inspection Criteria</li>
              <li>Asbestos Management Recommendations</li>
              <li>Register Review Record</li>
              <li>UKAS Certificate of Conformity</li>
            </ol>
          </li>
        </ul>
      </section>

      {/* Section A */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-2xl font-semibold tracking-tight text-ink mb-4">
          Section A: Survey Details
        </h2>
        <table className="w-full text-sm border-collapse border border-neutral-300">
          <tbody>
            <SubHeading label="Property" />
            <Row label="Type of Survey">Asbestos Management Survey (HSG264)</Row>
            <Row label="Address of Property">
              <span className="font-medium">{premises.name}</span>
              {"\n"}
              {premises.address}
            </Row>
            <Row label="Property Description">{pd.property_description}</Row>
            <Row label="Premises Use">{premises.use}</Row>
            <Row label="Dutyholder (Responsible Person)">{premises.responsible_person}</Row>

            <SubHeading label="Client" />
            <Row label="Client">
              {pd.client_name}
              {pd.client_address && `\n${pd.client_address}`}
            </Row>
            <Row label="Contact Name">{pd.contact_name}</Row>
            <Row label="Contact Telephone Number">{pd.contact_telephone}</Row>

            <SubHeading label="Survey context" />
            <Row label="Date of Survey">{job.assessment_date}</Row>
            <Row label="Categories of persons considered by the survey">
              {pd.categories_of_persons}
            </Row>
            <Row label="Groups given special consideration (e.g. maintenance contractors, cleaners)">
              {pd.special_consideration_groups}
            </Row>
            <Row label="Existing asbestos management controls observed on site">
              {job.measures.length > 0 ? (
                <ul className="list-disc ml-5 space-y-1">
                  {job.measures.map((m) => (
                    <li key={m.id}>{m.description}</li>
                  ))}
                </ul>
              ) : (
                ""
              )}
            </Row>

            <SubHeading label="Authorship & timeline" />
            <Row label="Surveyed by">{job.assessor_name}</Row>
            <Row label="Date of Report Completion">{jd.date_of_report_completion}</Row>
            <Row label="Date of QA">{jd.date_of_qa}</Row>
            <Row label="QA Name">{jd.qa_name}</Row>
            <Row label="Report Validated by">{jd.report_validated_by}</Row>
            <Row label="Report by">{jd.report_company}</Row>
            <Row label="Date of Issue">{jd.date_of_issue}</Row>
            <Row label="Recommended Re-inspection Date">{jd.review_date}</Row>
          </tbody>
        </table>
      </section>

      {/* Section B */}
      <section className="mb-12 print:break-after-page text-sm space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Section B: Introduction</h2>

        <div>
          <h3 className="font-semibold text-ink mb-2">1. Purpose of the survey</h3>
          <p className="text-slate-700 leading-relaxed">
            This Asbestos Management Survey has been undertaken in order to
            locate, as far as reasonably practicable, the presence and extent
            of any suspected asbestos-containing materials (ACMs) within the
            building which could be damaged or disturbed during normal
            occupancy, and to assess their condition.
          </p>
          <p className="text-slate-700 leading-relaxed mt-2">The key aims of this survey are:</p>
          <ul className="list-disc ml-6 mt-2 space-y-1 text-slate-700">
            <li>To identify, presume or strongly presume the presence of ACMs in areas that could be disturbed by building occupants, maintenance workers, or contractors.</li>
            <li>To record the location, extent, product type and condition of each identified or presumed ACM.</li>
            <li>To provide the information necessary for the dutyholder to prepare and maintain an Asbestos Register and Management Plan under Regulation 4 of the Control of Asbestos Regulations 2012.</li>
          </ul>
          <p className="text-slate-700 leading-relaxed mt-2">
            <span className="font-semibold">Note:</span> This is a Management
            Survey conducted in accordance with HSG264. It is{" "}
            <span className="font-semibold">not</span> a Refurbishment/Demolition
            Survey and is not sufficient to support intrusive works. Where
            refurbishment or demolition is planned, a separate R&amp;D survey must
            be commissioned.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-ink mb-2">2. Survey scope</h3>

          <h4 className="font-semibold text-slate-800 mt-3 mb-1">2.1 General</h4>
          <p className="text-slate-700 leading-relaxed">
            This is a non-intrusive visual inspection. The surveyor will not
            take bulk samples, will not open up inaccessible voids or enclosed
            risers beyond removable access hatches, and will not disturb
            surfaces in a way that could release fibres. Any material that
            cannot be positively identified is recorded as a{" "}
            <span className="font-semibold">presumed ACM</span> and managed
            accordingly until proven otherwise through analysis.
          </p>

          <h4 className="font-semibold text-slate-800 mt-3 mb-1">2.2 Parts of the premises to which the survey applies</h4>
          <p className="text-slate-700 leading-relaxed">
            This survey covers the parts of the property that fall within the
            responsibility of the dutyholder under CAR 2012 — communal areas,
            plant and service rooms, accessible roof voids, and common
            externals. Private demised areas have only been surveyed where
            access was granted.
          </p>

          <h4 className="font-semibold text-slate-800 mt-3 mb-1">2.3 Safe access to concealed spaces</h4>
          <p className="text-slate-700 leading-relaxed">
            In accordance with HSE Guide INDG402 Safe Use of Ladders and
            Stepladders, access to inspect loft areas, roof spaces and service
            risers will only be attempted where this can be done safely. Where
            access was not possible, the area is recorded as{" "}
            <span className="font-semibold">&quot;presumed&quot;</span> pending a
            further R&amp;D survey.
          </p>

          <h4 className="font-semibold text-slate-800 mt-3 mb-1">2.4 Limitations</h4>
          <p className="text-slate-700 leading-relaxed">
            Hidden construction elements (within wall cavities, behind
            cladding, beneath floor screeds) cannot be inspected without
            intrusive investigation. Any such elements should be considered{" "}
            <span className="font-semibold">presumed ACMs</span> until confirmed otherwise.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-ink mb-2">3. Legal relations</h3>
          <p className="text-slate-700 leading-relaxed">
            This survey has been carried out and formally documented in
            accordance with the requirements of the{" "}
            <span className="font-semibold">Control of Asbestos Regulations 2012 (CAR 2012)</span>,
            in particular the duty to manage asbestos in non-domestic premises
            set out in Regulation 4. CAR 2012 is enforced by the Health &amp;
            Safety Executive (HSE).
          </p>
          <p className="text-slate-700 leading-relaxed mt-2">
            Where appropriate, the survey has also taken into consideration
            the following key legislation, approved codes of practice and guidance:
          </p>
          <ul className="list-disc ml-6 mt-2 space-y-0.5 text-slate-700">
            <li>HSG264 — Asbestos: The survey guide</li>
            <li>HSG227 — A comprehensive guide to managing asbestos in premises</li>
            <li>HSG247 — Asbestos: The licensed contractors&rsquo; guide</li>
            <li>HSG248 — Asbestos: The analysts&rsquo; guide</li>
            <li>L143 — Managing and working with asbestos (ACoP)</li>
            <li>MDHS 100 — Surveying, sampling and assessment of ACMs</li>
            <li>The Health and Safety at Work etc. Act 1974</li>
            <li>Construction (Design and Management) Regulations 2015</li>
            <li>The Hazardous Waste (England and Wales) Regulations 2005</li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-ink mb-2">4. Approach adopted</h3>
          <p className="text-slate-700 leading-relaxed">
            The methodology follows the guidance set out in HSG264 and MDHS 100
            for a Management Survey. The survey steps are:
          </p>
          <ol className="list-decimal ml-6 mt-2 space-y-0.5 text-slate-700">
            <li>Obtain information on the building, its age, construction, and planned uses.</li>
            <li>Identify the surveyable extent and record areas of no-access.</li>
            <li>Inspect each accessible area systematically, recording suspected ACMs by product type and location.</li>
            <li>Assess material condition and surface treatment for each identified or presumed ACM.</li>
            <li>Assess the likelihood that each material could be disturbed during normal occupancy or routine maintenance.</li>
            <li>Combine material and priority assessments to derive an overall risk rating.</li>
            <li>Record recommendations: manage in situ, label, encapsulate, remove under licence, or commission further sampling.</li>
            <li>Produce an Asbestos Register suitable for adoption into the dutyholder&rsquo;s Management Plan.</li>
            <li>Define the date by which the register should be re-inspected (typically 12 months).</li>
          </ol>
        </div>
      </section>

      {/* Section C */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-2xl font-semibold tracking-tight text-ink mb-4">
          Section C: Asbestos Register &amp; Recommended Actions
        </h2>

        {/* Findings overview — narrative summary */}
        <div className="mb-8 break-inside-avoid">
          <h3 className="font-semibold text-ink mb-2">Findings overview</h3>
          {job.summary.trim() !== "" ? (
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {job.summary}
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">
              No narrative summary recorded.
            </p>
          )}
        </div>

        {/* Ratings guide */}
        <div className="mb-6 break-inside-avoid">
          <h3 className="font-semibold text-ink mb-2">Material &amp; priority assessment guide</h3>
          <table className="w-full text-sm border-collapse border border-neutral-300">
            <tbody>
              <tr>
                <td rowSpan={3} className="border border-neutral-300 px-3 py-2 font-semibold bg-night text-white w-48 align-top">
                  Likelihood of Disturbance
                </td>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-red-600 w-24">HIGH</td>
                <td className="border border-neutral-300 px-3 py-1.5">
                  Material is readily accessible, poorly protected and in an area subject to routine disturbance or maintenance
                </td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-amber-600">MEDIUM</td>
                <td className="border border-neutral-300 px-3 py-1.5">
                  Material is accessible but partially protected, or in an area subject to occasional disturbance
                </td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-green-700">LOW</td>
                <td className="border border-neutral-300 px-3 py-1.5">
                  Material is enclosed, encapsulated or in an area with negligible occupant access
                </td>
              </tr>
              <tr>
                <td rowSpan={3} className="border border-neutral-300 px-3 py-2 font-semibold bg-night text-white align-top">
                  Severity of Exposure
                </td>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-red-600">HIGH</td>
                <td className="border border-neutral-300 px-3 py-1.5">
                  Friable material (e.g. sprayed coating, lagging, AIB) with high fibre-release potential if disturbed
                </td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-amber-600">MEDIUM</td>
                <td className="border border-neutral-300 px-3 py-1.5">
                  Semi-friable material (e.g. textured coatings, gaskets) with moderate fibre-release potential
                </td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-green-700">LOW</td>
                <td className="border border-neutral-300 px-3 py-1.5">
                  Well-bonded material (e.g. asbestos cement, vinyl floor tiles) with low fibre-release potential
                </td>
              </tr>
              <tr>
                <td rowSpan={3} className="border border-neutral-300 px-3 py-2 font-semibold bg-night text-white align-top">
                  Overall Priority Rating
                </td>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-red-600">HIGH</td>
                <td className="border border-neutral-300 px-3 py-1.5">
                  Urgent action required. Consider isolation, encapsulation or licensed removal
                </td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-amber-600">MEDIUM</td>
                <td className="border border-neutral-300 px-3 py-1.5">
                  Essential management action. Label, record on register and monitor condition
                </td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-green-700">LOW</td>
                <td className="border border-neutral-300 px-3 py-1.5">
                  Manage in situ with routine re-inspection. No immediate action beyond the existing management plan
                </td>
              </tr>
              <tr>
                <td colSpan={3} className="border border-neutral-300 px-3 py-1.5 bg-slate-50 text-xs">
                  Abbreviations used in the register: <span className="font-semibold text-red-600">H</span>,{" "}
                  <span className="font-semibold text-amber-600">M</span>,{" "}
                  <span className="font-semibold text-green-700">L</span>. L = likelihood of disturbance, S = severity of exposure, O = overall priority.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Overall risk rating statement */}
        <div className="mb-6 break-inside-avoid text-sm space-y-3">
          <h3 className="font-semibold text-ink">Overall exposure risk</h3>
          {job.findings.length > 0 ? (
            <>
              <p className="text-slate-700">
                <span className="font-semibold">Current risk</span> — it is considered that the overall risk to life from asbestos exposure at the property, at the time of the survey is:{" "}
                <span className={`font-bold ${riskColor(maxCurrent)}`}>{riskWord(maxCurrent)}</span>
              </p>
              <p className="text-slate-700">
                <span className="font-semibold">Residual risk</span> — following the implementation of the recommendations set out within the action plan, the overall risk to life from asbestos exposure at the property will be reduced to:{" "}
                <span className={`font-bold ${riskColor(maxResidual)}`}>{riskWord(maxResidual)}</span>
              </p>
            </>
          ) : (
            <p className="text-slate-500 italic">No ACMs recorded — overall exposure rating cannot be derived.</p>
          )}

          <h4 className="font-semibold text-ink mt-4">Orientation</h4>
          <p className="text-slate-700">
            All location references are recorded from the perspective of facing
            toward the building from the outside. LHS = Left Hand Side, RHS = Right Hand Side.
          </p>
        </div>

        {/* Asbestos register — full detail */}
        <h3 className="font-semibold text-ink mb-2">Asbestos Register</h3>
        {job.findings.length > 0 ? (
          <div className="mb-8 overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-neutral-300">
              <thead>
                <tr className="bg-night text-white">
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold w-20">ID</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Product Type</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Location</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Material / Condition</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Persons at Risk</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Existing Management</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-center font-semibold" colSpan={3}>
                    Current Priority
                    <div className="grid grid-cols-3 text-[10px] font-normal mt-0.5">
                      <span>L</span><span>S</span><span>O</span>
                    </div>
                  </th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Recommended Action</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-center font-semibold" colSpan={3}>
                    Residual Priority
                    <div className="grid grid-cols-3 text-[10px] font-normal mt-0.5">
                      <span>L</span><span>S</span><span>O</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {job.findings.map((f) => (
                  <tr key={f.id} className="align-top">
                    <td className="border border-neutral-300 px-2 py-1.5 font-medium">{f.id}</td>
                    <td className="border border-neutral-300 px-2 py-1.5">{f.category}</td>
                    <td className="border border-neutral-300 px-2 py-1.5">{f.location}</td>
                    <td className="border border-neutral-300 px-2 py-1.5">{f.hazard_description}</td>
                    <td className="border border-neutral-300 px-2 py-1.5">{f.persons_affected}</td>
                    <td className="border border-neutral-300 px-2 py-1.5">{f.existing_controls || "None."}</td>
                    <td className="border border-neutral-300 px-2 py-1.5 text-center">{lsLabel(f.current_risk.likelihood)}</td>
                    <td className="border border-neutral-300 px-2 py-1.5 text-center">{lsLabel(f.current_risk.severity)}</td>
                    <td className={`border border-neutral-300 px-2 py-1.5 text-center font-semibold ${riskColor(f.current_risk.overall)}`}>
                      {riskLabel(f.current_risk.overall)}
                    </td>
                    <td className="border border-neutral-300 px-2 py-1.5">{f.recommendations}</td>
                    <td className="border border-neutral-300 px-2 py-1.5 text-center">{lsLabel(f.residual_risk.likelihood)}</td>
                    <td className="border border-neutral-300 px-2 py-1.5 text-center">{lsLabel(f.residual_risk.severity)}</td>
                    <td className={`border border-neutral-300 px-2 py-1.5 text-center font-semibold ${riskColor(f.residual_risk.overall)}`}>
                      {riskLabel(f.residual_risk.overall)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic mb-8">
            No asbestos-containing materials identified or presumed.
          </p>
        )}

        {/* Grouped by product type */}
        <h3 className="font-semibold text-ink mb-2">Findings grouped by product type</h3>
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
          <p className="text-sm text-slate-500 italic">No findings recorded.</p>
        )}

        {/* Record of management actions taken */}
        {job.actions_taken.length > 0 && (
          <div className="mt-8 break-inside-avoid">
            <h3 className="font-semibold text-ink mb-2">Record of Management Actions Taken</h3>
            <p className="text-xs text-slate-600 mb-2">
              Any actions taken by the dutyholder or appointed contractors in
              accordance with the survey recommendations are detailed below.
              Licensed removals must be carried out by an HSE-licensed
              contractor in accordance with HSG247.
            </p>
            <table className="w-full text-xs border-collapse border border-neutral-300">
              <thead>
                <tr className="bg-night text-white">
                  <th className="border border-neutral-300 px-2 py-1.5 text-left w-24">Date</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left w-20">ID Ref</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left">Action Taken</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left w-32">By Whom</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left">Further Actions Required</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left w-24">Date Due</th>
                </tr>
              </thead>
              <tbody>
                {job.actions_taken.map((a) => (
                  <tr key={a.id} className="align-top">
                    <td className="border border-neutral-300 px-2 py-1.5">{a.date}</td>
                    <td className="border border-neutral-300 px-2 py-1.5 font-medium">{a.finding_ref}</td>
                    <td className="border border-neutral-300 px-2 py-1.5 whitespace-pre-wrap">{a.action}</td>
                    <td className="border border-neutral-300 px-2 py-1.5">{a.by_whom}</td>
                    <td className="border border-neutral-300 px-2 py-1.5 whitespace-pre-wrap">{a.further_actions}</td>
                    <td className="border border-neutral-300 px-2 py-1.5">{a.date_due}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Signature block */}
        <div className="mt-10 break-inside-avoid">
          <h3 className="font-semibold text-ink mb-3">Declaration</h3>
          <p className="text-xs text-slate-600 mb-4 leading-relaxed">
            I confirm that this asbestos management survey has been carried
            out and recorded in accordance with the methodology of HSG264 as
            described in Section B, and that the findings, presumptions and
            recommendations recorded above represent my professional opinion
            based on the conditions observed at the time of the survey.
          </p>
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-slate-500 mb-6">
                Surveyor
              </p>
              <div className="border-b border-neutral-400 h-10" />
              <div className="flex justify-between mt-2 text-xs">
                <span className="text-slate-500">Signature</span>
                <span className="tabular-nums text-slate-700">
                  {job.assessment_date || ""}
                </span>
              </div>
              <p className="mt-3 font-medium text-ink">
                {job.assessor_name || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-slate-500 mb-6">
                Report validated by
              </p>
              <div className="border-b border-neutral-400 h-10" />
              <div className="flex justify-between mt-2 text-xs">
                <span className="text-slate-500">Signature</span>
                <span className="tabular-nums text-slate-700">
                  {jd.date_of_qa || ""}
                </span>
              </div>
              <p className="mt-3 font-medium text-ink">
                {jd.report_validated_by || "—"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section D */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-2xl font-semibold tracking-tight text-ink mb-4">
          Section D: Photographic Evidence of Asbestos Findings
        </h2>
        {evidencePhotos.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {evidencePhotos.map((p, i) => (
              <figure
                key={`${p.src.id}-${i}`}
                className="border border-neutral-300 rounded p-3 break-inside-avoid"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src.data_url}
                  alt={p.src.file_name}
                  className="w-full h-48 object-cover rounded"
                />
                <figcaption className="mt-2 text-xs">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-ink">
                      Evidence {i + 1}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="font-medium text-slate-700">{p.ref}</span>
                  </div>
                  <p className="text-slate-600 mt-1 leading-snug">
                    {p.description}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic">
            No photographs attached to findings.
          </p>
        )}
      </section>

      {/* Section E */}
      <section className="space-y-10">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Section E: Appendices</h2>

        {/* Appendix i */}
        <div className="print:break-before-page">
          <h3 className="font-semibold text-ink mb-2">
            Appendix i: Asbestos Management Controls Observed on Site
          </h3>
          {measuresWithPhotos.length > 0 ? (
            <table className="w-full text-sm border-collapse border border-neutral-300">
              <thead>
                <tr className="bg-night text-white">
                  <th className="border border-neutral-300 px-3 py-2 text-left font-semibold w-1/2">Description and Locations</th>
                  <th className="border border-neutral-300 px-3 py-2 text-left font-semibold">Photographs</th>
                </tr>
              </thead>
              <tbody>
                {measuresWithPhotos.map((m) => (
                  <tr key={m.id} className="align-top">
                    <td className="border border-neutral-300 px-3 py-2 whitespace-pre-wrap">
                      <div className="font-medium text-slate-500 text-xs mb-1">{m.ref}</div>
                      {m.description}
                    </td>
                    <td className="border border-neutral-300 px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        {(m.photos ?? []).map((p) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={p.id}
                            src={p.data_url}
                            alt={p.file_name}
                            className="w-32 h-24 object-cover rounded border border-neutral-300"
                          />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-slate-500 italic">No management controls with photographs recorded.</p>
          )}
          {job.measures.some((m) => !m.photos || m.photos.length === 0) && (
            <p className="text-xs text-slate-500 mt-2">
              Note: management controls without photographs are listed in Section A.
            </p>
          )}
        </div>

        {/* Appendix ii */}
        <div className="print:break-before-page text-sm">
          <h3 className="font-semibold text-ink mb-2">
            Appendix ii: Asbestos Survey Inspection Criteria
          </h3>
          <p className="text-slate-700 leading-relaxed mb-3">
            Outlined below is the specific assessment criteria (consistent with
            HSG264 and MDHS 100) that has been applied in order to identify,
            record and assess suspected asbestos-containing materials at the
            property. Where ACMs or management deficiencies have been
            established, the issues are recorded in Section C.
          </p>
          <div className="space-y-4">
            {[
              { heading: "Building Context", items: [
                "Has the year of construction and any significant refurbishment history been reviewed?",
                "Is an existing Asbestos Register or previous survey report available on site?",
                "Is the dutyholder under CAR 2012 clearly identified and recorded?",
              ]},
              { heading: "Product Types Inspected", items: [
                "Sprayed coatings on structural steelwork and underside of floors?",
                "Thermal insulation (lagging) on pipes, boilers, calorifiers and tanks?",
                "Asbestos Insulating Board (AIB) in ceilings, partitions, soffits, riser panels and fire doors?",
                "Asbestos cement in soffits, gutters, rainwater goods, flues and water tanks?",
                "Textured decorative coatings on ceilings and walls?",
                "Vinyl floor tiles, sheet flooring and associated bitumen adhesive?",
                "Gaskets, seals and ropes around pipework and flue connections?",
                "Roofing felt, bitumen DPC and bitumen-based products?",
              ]},
              { heading: "Material Condition", items: [
                "Is the surface of any identified or presumed ACM damaged, cracked, water-stained or visibly friable?",
                "Has any material been disturbed, drilled or partially removed by previous works?",
                "Is any material subject to ongoing water ingress, vibration or other active degradation?",
              ]},
              { heading: "Surface Treatment & Encapsulation", items: [
                "Are ACMs painted, sealed or otherwise encapsulated to prevent fibre release?",
                "Where encapsulated, is the encapsulation intact and in good condition?",
              ]},
              { heading: "Accessibility & Disturbance Potential", items: [
                "Is the material located where routine maintenance, cleaning or occupant activity could disturb it?",
                "Is the material at high level, out of reach, or in a restricted-access plant room?",
                "Could contractors reasonably be expected to encounter the material during future works?",
              ]},
              { heading: "Labelling & Signage", items: [
                "Are all known or presumed ACMs clearly labelled with the standardised asbestos warning label?",
                "Are asbestos warning signs displayed at entrances to plant rooms, risers and other restricted areas?",
              ]},
              { heading: "Management Arrangements", items: [
                "Is an up-to-date written Asbestos Management Plan in place?",
                "Is the Asbestos Register accessible to maintenance staff and contractors before work begins?",
                "Is a permit-to-work system in operation for any works that may disturb an ACM?",
                "Are contractors required to sign the Asbestos Register prior to commencing any work?",
              ]},
              { heading: "Re-inspection & Records", items: [
                "Has the premises been re-inspected within the last 12 months?",
                "Are records kept of any minor disturbances, encapsulation or licensed removals?",
                "Are air-monitoring records (where applicable) kept on file?",
              ]},
              { heading: "Emergency Arrangements", items: [
                "Are procedures in place for dealing with accidental damage to an ACM (isolation, air monitoring, notification)?",
                "Is the HSE F10 notification process understood by the dutyholder where licensed works are foreseeable?",
              ]},
            ].map((group) => (
              <div key={group.heading} className="break-inside-avoid">
                <h4 className="font-semibold text-ink bg-amber-100 px-2 py-1 border border-neutral-300">
                  {group.heading}
                </h4>
                <ul className="border border-t-0 border-neutral-300 px-6 py-2 list-disc space-y-0.5 text-slate-700">
                  {group.items.map((q) => <li key={q}>{q}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Appendix iii */}
        <div className="print:break-before-page text-sm">
          <h3 className="font-semibold text-ink mb-2">
            Appendix iii: Asbestos Management Recommendations
          </h3>
          <p className="text-slate-700 leading-relaxed">
            The dutyholder must maintain an Asbestos Management Plan that is
            reviewed at least annually and updated whenever an ACM is disturbed,
            encapsulated or removed. All known or presumed ACMs must be
            labelled, recorded on the Asbestos Register and communicated to any
            person whose work could foreseeably disturb them. Where licensed
            removal is required, an HSE-licensed contractor must be engaged and
            the work notified on HSE form ASB5/F10 at least 14 days in advance.
            Air monitoring and clearance certification under HSG248 must be
            arranged for licensed works.
          </p>
        </div>

        {/* Appendix iv */}
        <div className="print:break-before-page">
          <h3 className="font-semibold text-ink mb-2">
            Appendix iv: Register Review Record
          </h3>
          <p className="text-xs text-slate-600 mb-2">
            Reviewing the Asbestos Register and recording any change in
            condition on an annual basis (or immediately following any
            disturbance) is an essential part of the dutyholder&rsquo;s
            obligations under CAR 2012.
          </p>
          <table className="w-full text-sm border-collapse border border-neutral-300">
            <thead>
              <tr className="bg-night text-white">
                <th className="border border-neutral-300 px-3 py-2 text-left w-40">Date</th>
                <th className="border border-neutral-300 px-3 py-2 text-left">Comments</th>
                <th className="border border-neutral-300 px-3 py-2 text-left w-40">Signature</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}>
                  <td className="border border-neutral-300 px-3 py-4">&nbsp;</td>
                  <td className="border border-neutral-300 px-3 py-4">&nbsp;</td>
                  <td className="border border-neutral-300 px-3 py-4">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Appendix v */}
        <div className="print:break-before-page text-sm">
          <h3 className="font-semibold text-ink mb-2">
            Appendix v: UKAS Certificate of Conformity
          </h3>
          <p className="text-slate-700 leading-relaxed">
            A Certificate of Conformity is a statement that the issuing
            organisation has produced an asbestos management survey that is
            suitable and sufficient and has been carried out in accordance with
            HSG264. Where the surveying organisation is accredited to ISO/IEC
            17020 by the United Kingdom Accreditation Service (UKAS), the
            accreditation schedule and number are recorded below.
          </p>
        </div>
      </section>
    </main>
  );
}
