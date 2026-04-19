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

function riskWord(overall: number) {
  if (overall <= 2) return "LOW";
  if (overall <= 3) return "MEDIUM";
  return "HIGH";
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
      <td className="border border-neutral-300 px-3 py-2 font-semibold bg-night text-white w-64">
        {label}
      </td>
      <td className="border border-neutral-300 px-3 py-2 whitespace-pre-wrap">
        {children || <span className="text-slate-300">—</span>}
      </td>
    </tr>
  );
}

function SubHeading({ label }: { label: string }) {
  return (
    <tr>
      <td
        colSpan={2}
        className="border border-neutral-300 px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase bg-slate-100 text-slate-700"
      >
        {label}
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
    const photos: { src: MeasurePhoto; ref: string; description: string }[] = [];
    if (!currentJob) return photos;
    for (const f of currentJob.findings) {
      for (const img of f.images ?? []) {
        photos.push({
          src: img,
          ref: f.id,
          description: f.hazard_description,
        });
      }
    }
    return photos;
  }, [currentJob]);

  if (!currentPremises || !currentJob) return null;

  const coverPhoto = currentPremises.header_image;

  const pd = currentPremises.details;
  const jd = currentJob.details;

  const orderedCategories = CATEGORIES.filter((c) => findingsByCategory.has(c));

  const maxCurrent = currentJob.findings.length
    ? Math.max(...currentJob.findings.map((f) => f.current_risk.overall))
    : 0;
  const maxResidual = currentJob.findings.length
    ? Math.max(...currentJob.findings.map((f) => f.residual_risk.overall))
    : 0;

  const measuresWithPhotos = currentJob.measures.filter(
    (m) => m.photos && m.photos.length > 0,
  );

  return (
    <main className="w-full max-w-5xl mx-auto px-8 py-8 print:max-w-full print:px-0 print:py-0">
      {/* Print button */}
      <div className="no-print mb-8 flex gap-3">
        <button
          onClick={() => window.print()}
          className="bg-night text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-neutral-800 transition-colors"
        >
          Print / Save as PDF
        </button>
      </div>

      {/* Cover */}
      <section className="mb-16 print:break-after-page min-h-[85vh] flex flex-col justify-between py-16">
        <div className="flex items-center gap-2.5 text-sm tracking-tight text-neutral-500">
          <span className="h-2 w-2 rounded-full bg-brand shadow-[0_0_14px_rgba(212,244,121,0.55)]" />
          <span className="font-semibold text-ink">venmark</span>
          <span className="text-neutral-300">·</span>
          <span>Fire Risk Assessment</span>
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
            {JOB_TYPE_LABELS[currentJob.type]} risk assessment
          </p>
          <h1 className="report-premises-name text-6xl font-semibold tracking-tight text-ink leading-[1.05]">
            {currentPremises.name}
          </h1>
          <p className="text-xl text-neutral-500 mt-4 whitespace-pre-line">
            {currentPremises.address}
          </p>
        </div>

        <div className="flex items-end justify-between pt-10 border-t border-neutral-200">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-neutral-400">Date</p>
            <p className="text-lg font-semibold text-ink mt-1 tabular-nums">
              {currentJob.assessment_date || "—"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium tracking-widest uppercase text-neutral-400">Assessor</p>
            <p className="text-lg font-semibold text-ink mt-1">
              {currentJob.assessor_name}
            </p>
          </div>
        </div>

      </section>

      {/* Contents */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-2xl font-semibold tracking-tight text-ink mb-6">CONTENTS</h2>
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
              <li>Findings overview</li>
              <li>Assessment ratings guide</li>
              <li>Record of significant findings &amp; action plan</li>
              <li>Record of actions taken</li>
            </ul>
          </li>
          <li><span className="font-semibold">Section D:</span> Photographic Evidence of Significant Findings</li>
          <li>
            <span className="font-semibold">Section E:</span> Appendices
            <ol className="list-[lower-roman] ml-10 mt-1 space-y-0.5 text-slate-700">
              <li>Fire Equipment in Place in the Common Areas at the Time of the Assessment</li>
              <li>Fire Risk Assessment Inspection Criteria</li>
              <li>Emergency Evacuation Recommendations</li>
              <li>Assessment Review Record</li>
              <li>BAFE Certificate of Conformity</li>
            </ol>
          </li>
        </ul>
      </section>

      {/* Section A */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-2xl font-semibold tracking-tight text-ink mb-4">Section A: Risk Assessment Details</h2>
        <table className="w-full text-sm border-collapse border border-neutral-300">
          <tbody>
            <SubHeading label="Property" />
            <Row label="Type of Assessment">{JOB_TYPE_LABELS[currentJob.type]} Risk Assessment</Row>
            <Row label="Address of Property">
              <span className="font-medium">{currentPremises.name}</span>
              {"\n"}
              {currentPremises.address}
            </Row>
            <Row label="Property Description">{pd.property_description}</Row>
            <Row label="Premises Use">{currentPremises.use}</Row>
            <Row label="Responsible Person">{currentPremises.responsible_person}</Row>

            <SubHeading label="Client" />
            <Row label="Client">
              {pd.client_name}
              {pd.client_address && `\n${pd.client_address}`}
            </Row>
            <Row label="Contact Name">{pd.contact_name}</Row>
            <Row label="Contact Telephone Number">{pd.contact_telephone}</Row>

            <SubHeading label="Assessment context" />
            <Row label="Date of Assessment">{currentJob.assessment_date}</Row>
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
            <Row label="Designated Fire Evacuation Assembly Point">
              {pd.assembly_point}
            </Row>
            <Row label="Fire Loss Experience">{pd.fire_loss_experience}</Row>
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

            <SubHeading label="Authorship & timeline" />
            <Row label="Prepared by">{currentJob.assessor_name}</Row>
            <Row label="Date of Report Completion">{jd.date_of_report_completion}</Row>
            <Row label="Date of QA">{jd.date_of_qa}</Row>
            <Row label="QA Name">{jd.qa_name}</Row>
            <Row label="Report Validated by">{jd.report_validated_by}</Row>
            <Row label="Report by">{jd.report_company}</Row>
            <Row label="Date of Issue">{jd.date_of_issue}</Row>
            <Row label="Recommend Review Date">{jd.review_date}</Row>
          </tbody>
        </table>
      </section>

      {/* Section B */}
      <section className="mb-12 print:break-after-page text-sm space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Section B: Introduction</h2>

        <div>
          <h3 className="font-semibold text-ink mb-2">1. Purpose of the assessment</h3>
          <p className="text-slate-700 leading-relaxed">
            This Fire Risk Assessment has been undertaken in order to achieve an
            organised and methodical examination of the premises and the current
            management arrangements that have a bearing on the likelihood that a
            fire could start and cause harm to those in and around the premises.
          </p>
          <p className="text-slate-700 leading-relaxed mt-2">The key aims of this fire risk assessment are:</p>
          <ul className="list-disc ml-6 mt-2 space-y-1 text-slate-700">
            <li>To identify all significant fire hazards which may present a risk to life on the premises and those who may be affected.</li>
            <li>To consider the risk factors that have a bearing on the potential severity of each of the identified hazards.</li>
            <li>To decide upon the physical, engineered and procedural fire precautions and management controls that are necessary in order to ensure the safety of all people on premises so far as is reasonably practical.</li>
          </ul>
          <p className="text-slate-700 leading-relaxed mt-2">
            <span className="font-semibold">Note:</span> The purpose of this report
            is to assess fire risks to life, in accordance with the applicable
            legal requirements. The risks to property and business continuity are
            not within the scope of the assessment.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-ink mb-2">2. Assessment scope</h3>

          <h4 className="font-semibold text-slate-800 mt-3 mb-1">2.1 General</h4>
          <p className="text-slate-700 leading-relaxed">
            The assessment is a non-intrusive inspection of measures to protect
            people from the consequences of a fire in the building and not
            specifically for protection of the property or business. The fire
            risk assessor will not apply any tools or make any holes while on
            site; will not operate any functional test of any equipment or
            systems on site; and will not measure any sound or light levels. No
            samples will be taken of any materials on site.
          </p>

          <h4 className="font-semibold text-slate-800 mt-3 mb-1">2.2 Parts of the premises to which the assessment applies</h4>
          <p className="text-slate-700 leading-relaxed">
            This assessment covers the parts of the property that fall within
            the responsibility of the landlord / managing agent, e.g. all
            communal areas, building externals and contractor / plant rooms.
            Areas inside private dwellings have not been included within the
            scope of the assessment.
          </p>

          <h4 className="font-semibold text-slate-800 mt-3 mb-1">2.3 Safe access to loft areas and roof spaces</h4>
          <p className="text-slate-700 leading-relaxed">
            In accordance with HSE Guide INDG402 Safe Use of Ladders and
            Stepladders, access to inspect loft areas or roof spaces will only
            be attempted where this can be done safely. Where access is not
            possible, additional arrangements may be required and will be
            discussed with the client.
          </p>

          <h4 className="font-semibold text-slate-800 mt-3 mb-1">2.4 Cladding and external walling systems / construction</h4>
          <p className="text-slate-700 leading-relaxed">
            A full investigation into potential fire hazards associated with any
            cladding or external walling systems in place is <span className="font-semibold">not</span> included within the
            scope of this fire risk assessment. Where applicable, a recommendation
            may be made for further investigation by a Chartered Engineer with
            suitable specialist experience.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-ink mb-2">3. Legal relations</h3>
          <p className="text-slate-700 leading-relaxed">
            The assessment has been carried out and formally documented in
            accordance with the requirements of the{" "}
            <span className="font-semibold">Regulatory Reform (Fire Safety) Order 2005</span>.
            The Order is enforced by the local Fire and Rescue authority.
          </p>
          <p className="text-slate-700 leading-relaxed mt-2">
            Where appropriate, the assessment has also taken into consideration
            the following key legislation, approved codes of practice and guidance:
          </p>
          <ul className="list-disc ml-6 mt-2 space-y-0.5 text-slate-700">
            <li>LGA — Fire safety in purpose-built flats guide</li>
            <li>BS 9991 — Fire safety in the design, management and use of residential buildings</li>
            <li>BS 5839-1 — Fire detection and fire alarm systems for buildings</li>
            <li>BS 5839-6 — Fire detection and fire alarm systems in domestic premises</li>
            <li>BS 5266-1 &amp; -8 — Emergency lighting</li>
            <li>BS 5306 — Fire extinguishing installations and equipment on premises</li>
            <li>BS 9251 — Fire sprinkler systems for domestic and residential occupancies</li>
            <li>BS 9990 — Non-automatic fire-fighting systems in buildings</li>
            <li>BS EN 62305 — Protection against lightning</li>
            <li>The Building Regulations 2010 (Fire Safety): Approved Document B</li>
            <li>The Health and Safety (Safety Signs and Signals) Regulations 1996</li>
            <li>The Health Act 2006; The Housing Act 2004</li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-ink mb-2">4. Approach adopted</h3>
          <p className="text-slate-700 leading-relaxed">
            This report, while not replicating the format of the example pro
            forma included within PAS 79 – 2 2020, is intended to cover all of
            the aspects considered in PAS 79 to provide a suitable and
            sufficient Fire Risk Assessment. The nine key steps are:
          </p>
          <ol className="list-decimal ml-6 mt-2 space-y-0.5 text-slate-700">
            <li>Obtain information on the building, the processes carried out in the building and the people present, or likely to be present, in the building.</li>
            <li>Identify the fire hazards and the means for their elimination or control.</li>
            <li>Assess the likelihood of a fire.</li>
            <li>Determine the fire protection measures in the building.</li>
            <li>Obtain relevant information about fire safety management.</li>
            <li>Make assessment of the likely consequences to people in the event of fire.</li>
            <li>Make an assessment of the fire risk.</li>
            <li>Formulate and document an action plan.</li>
            <li>Define the date by which the fire risk assessment should be reviewed.</li>
          </ol>
        </div>
      </section>

      {/* Section C */}
      <section className="mb-12 print:break-after-page">
        <h2 className="text-2xl font-semibold tracking-tight text-ink mb-4">
          Section C: Assessment of Identified Risks &amp; Recommended Actions
        </h2>

        {/* Findings overview — narrative summary */}
        <div className="mb-8 break-inside-avoid">
          <h3 className="font-semibold text-ink mb-2">Findings overview</h3>
          {currentJob.summary.trim() !== "" ? (
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {currentJob.summary}
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">
              No narrative summary recorded.
            </p>
          )}
        </div>

        {/* Ratings guide */}
        <div className="mb-6 break-inside-avoid">
          <h3 className="font-semibold text-ink mb-2">Assessment ratings guide</h3>
          <table className="w-full text-sm border-collapse border border-neutral-300">
            <tbody>
              <tr>
                <td rowSpan={3} className="border border-neutral-300 px-3 py-2 font-semibold bg-night text-white w-48 align-top">
                  Likelihood of Occurrence
                </td>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-red-600 w-24">HIGH</td>
                <td className="border border-neutral-300 px-3 py-1.5">Where it is highly likely that a fire will occur</td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-amber-600">MEDIUM</td>
                <td className="border border-neutral-300 px-3 py-1.5">Where there is clear potential for a fire to occur due to the issues observed</td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-green-700">LOW</td>
                <td className="border border-neutral-300 px-3 py-1.5">Where a fire is unlikely to occur</td>
              </tr>
              <tr>
                <td rowSpan={3} className="border border-neutral-300 px-3 py-2 font-semibold bg-night text-white align-top">
                  Severity
                </td>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-red-600">HIGH</td>
                <td className="border border-neutral-300 px-3 py-1.5">Death or serious injury highly likely to occur if hazard is realised</td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-amber-600">MEDIUM</td>
                <td className="border border-neutral-300 px-3 py-1.5">Outbreak of fire could foreseeably result in serious injury or death</td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-green-700">LOW</td>
                <td className="border border-neutral-300 px-3 py-1.5">Significant potential for serious injury or death</td>
              </tr>
              <tr>
                <td rowSpan={3} className="border border-neutral-300 px-3 py-2 font-semibold bg-night text-white align-top">
                  Overall Risk Assessment Rating
                </td>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-red-600">HIGH</td>
                <td className="border border-neutral-300 px-3 py-1.5">Significant risk(s) requiring urgent action</td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-amber-600">MEDIUM</td>
                <td className="border border-neutral-300 px-3 py-1.5">Area(s) of concern requiring essential action to be taken to reduce the risk</td>
              </tr>
              <tr>
                <td className="border border-neutral-300 px-3 py-1.5 font-semibold text-green-700">LOW</td>
                <td className="border border-neutral-300 px-3 py-1.5">No major additional fire precautions required. Maintain existing controls</td>
              </tr>
              <tr>
                <td colSpan={3} className="border border-neutral-300 px-3 py-1.5 bg-slate-50 text-xs">
                  Abbreviations used in the action plan: <span className="font-semibold text-red-600">H</span>,{" "}
                  <span className="font-semibold text-amber-600">M</span>,{" "}
                  <span className="font-semibold text-green-700">L</span>. L = likelihood, S = severity, O = overall.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Overall risk rating statement + keys */}
        <div className="mb-6 break-inside-avoid text-sm space-y-3">
          <h3 className="font-semibold text-ink">Overall risk rating</h3>
          {currentJob.findings.length > 0 ? (
            <>
              <p className="text-slate-700">
                <span className="font-semibold">Current risk</span> — it is considered that the overall risk to life from fire at the property, at the time of the assessment is:{" "}
                <span className={`font-bold ${riskColor(maxCurrent)}`}>{riskWord(maxCurrent)}</span>
              </p>
              <p className="text-slate-700">
                <span className="font-semibold">Residual risk</span> — following the implementation of the recommendations set out within the action plan, the overall risk to life from fire at the property will be reduced to:{" "}
                <span className={`font-bold ${riskColor(maxResidual)}`}>{riskWord(maxResidual)}</span>
              </p>
            </>
          ) : (
            <p className="text-slate-500 italic">No hazards recorded — overall risk rating cannot be derived.</p>
          )}

          <h4 className="font-semibold text-ink mt-4">Orientation</h4>
          <p className="text-slate-700">
            All location references are recorded from the perspective of facing
            toward the building from the outside. LHS = Left Hand Side, RHS = Right Hand Side.
          </p>
        </div>

        {/* All hazards — risk assessment detail table */}
        <h3 className="font-semibold text-ink mb-2">Risk Assessment</h3>
        {currentJob.findings.length > 0 ? (
          <div className="mb-8 overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-neutral-300">
              <thead>
                <tr className="bg-night text-white">
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold w-20">ID</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Category</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Location</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Hazard Description</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Persons Affected</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Existing Controls</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-center font-semibold" colSpan={3}>
                    Current Risk
                    <div className="grid grid-cols-3 text-[10px] font-normal mt-0.5">
                      <span>L</span><span>S</span><span>O</span>
                    </div>
                  </th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left font-semibold">Recommendations</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-center font-semibold" colSpan={3}>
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
          <p className="text-sm text-slate-500 italic mb-8">No hazards recorded.</p>
        )}

        {/* Grouped by category — action plan */}
        <h3 className="font-semibold text-ink mb-2">Record of significant findings &amp; action plan</h3>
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

        {/* Record of actions taken */}
        {currentJob.actions_taken.length > 0 && (
          <div className="mt-8 break-inside-avoid">
            <h3 className="font-semibold text-ink mb-2">Record of Actions Taken</h3>
            <p className="text-xs text-slate-600 mb-2">
              Any actions taken by responsible persons in accordance with the
              assessment recommendations are detailed below:
            </p>
            <table className="w-full text-xs border-collapse border border-neutral-300">
              <thead>
                <tr className="bg-night text-white">
                  <th className="border border-neutral-300 px-2 py-1.5 text-left w-24">Date</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left w-20">ID Ref</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left">Actions Taken</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left w-32">By Whom</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left">Further Actions Required</th>
                  <th className="border border-neutral-300 px-2 py-1.5 text-left w-24">Date Due</th>
                </tr>
              </thead>
              <tbody>
                {currentJob.actions_taken.map((a) => (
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
            I confirm that this fire risk assessment has been carried out and
            recorded in accordance with the scope and methodology described in
            Section B, and that the findings and recommendations recorded above
            represent my professional opinion based on the conditions observed
            at the time of the assessment.
          </p>
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-slate-500 mb-6">
                Assessor
              </p>
              <div className="border-b border-neutral-400 h-10" />
              <div className="flex justify-between mt-2 text-xs">
                <span className="text-slate-500">Signature</span>
                <span className="tabular-nums text-slate-700">
                  {currentJob.assessment_date || ""}
                </span>
              </div>
              <p className="mt-3 font-medium text-ink">
                {currentJob.assessor_name || "—"}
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
          Section D: Photographic Evidence of Significant Findings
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
            Appendix i: Fire Equipment in Place in the Common Areas at the Time of the Assessment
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
            <p className="text-sm text-slate-500 italic">No measures with photographs recorded.</p>
          )}
          {currentJob.measures.some((m) => !m.photos || m.photos.length === 0) && (
            <p className="text-xs text-slate-500 mt-2">
              Note: measures without photographs are listed in Section A.
            </p>
          )}
        </div>

        {/* Appendix ii */}
        <div className="print:break-before-page text-sm">
          <h3 className="font-semibold text-ink mb-2">
            Appendix ii: Fire Risk Assessment Inspection Criteria
          </h3>
          <p className="text-slate-700 leading-relaxed mb-3">
            Outlined below is the specific assessment criteria (consistent with
            PAS 79 — Fire risk assessment) that has been applied in order to
            identify the significant fire hazards and the associated risk
            factors at the property. Where areas of non-compliance have been
            established, the issues are recorded in Section C.
          </p>
          <div className="space-y-4">
            {[
              { heading: "Sources of Ignition", items: [
                "Have common area electrical circuits and installations been fitted/periodically inspected by an NICEIC approved contractor?",
                "Have all electrical cables/leads been routed so as not to cause trip hazards or exposure to damage?",
                "Has smoking been prohibited throughout all internal common areas within the building?",
                "Are fixed heating installations, gas appliances and boilers subject to regular maintenance by approved contractors?",
                "Is external refuse managed adequately; are suitable internal/external security arrangements in place?",
              ]},
              { heading: "Sources of Fuel", items: [
                "Is the property free from large accumulations of combustible materials?",
                "Is the property free from hazardous agents stored on site (explosive substances, flammable liquids, chemicals)?",
                "Is upholstered furniture free from tears and/or rips?",
              ]},
              { heading: "Sources of Oxygen", items: [
                "Are oxidising agents kept on site?",
                "Are onsite ducting systems adequately installed so as not to aid the rapid spread of fire?",
                "Are areas around ducting/ventilation adequately sealed?",
              ]},
              { heading: "Means of Escape", items: [
                "Are alternative means of escape provided if required?",
                "Do all fire escape routes lead to a place of safety?",
                "Are all final exit doors immediately operable without the use of a key?",
                "Are all escape routes kept clear from obstructions/unnecessary storage?",
                "Is there adequate compartmentation where required?",
              ]},
              { heading: "Emergency Escape Lighting", items: [
                "Is emergency escape lighting provided where required?",
                "Is emergency lighting serviced in accordance with BS 5266?",
                "Is emergency lighting tested on a monthly basis and records kept?",
              ]},
              { heading: "Fire Detection & Warning Arrangements", items: [
                "Is an automatic fire detection system installed within the common areas if required?",
                "Is the fire alarm system maintained in accordance with BS 5839-1?",
                "Are all manual fire alarm call points undamaged throughout the premises?",
              ]},
              { heading: "Fixed and Portable Fire Extinguishing Equipment", items: [
                "Are fire extinguishers provided and correct for the risks posed?",
                "Are all extinguishers serviced annually in accordance with BS 5306?",
                "Are fire extinguisher safety pins & tamper seals intact?",
              ]},
              { heading: "Signs and Notices", items: [
                "Are Fire Action Notices displayed and completed with building-specific information?",
                "Are there Emergency Condition (green & white) running man / fire exit signs along escape routes?",
                "Is there ‘Fire Door – Keep closed/locked/shut’ signage as appropriate?",
              ]},
              { heading: "Access for Fire Fighters & Fire Fighter Safety", items: [
                "Are there satisfactory areas for fire brigade vehicles to access the property?",
                "Is there satisfactory access for firefighters on foot?",
              ]},
              { heading: "Management of Fire Safety", items: [
                "Are all tenants given fire safety/evacuation training when flats are sold/let?",
                "Is a dedicated fire/health & safety logbook on site and kept up to date?",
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
            Appendix iii: Emergency Evacuation Recommendations
          </h3>
          <p className="text-slate-700 leading-relaxed">
            Residents should be familiar with the fire response policy stated in
            Section A and should follow the procedures set out in the fire
            action notices displayed in the common areas. In the event of a
            fire alarm activation, the primary escape routes are via the
            common stairwells leading to the final exits.
          </p>
        </div>

        {/* Appendix iv */}
        <div className="print:break-before-page">
          <h3 className="font-semibold text-ink mb-2">
            Appendix iv: Assessment Review Record
          </h3>
          <p className="text-xs text-slate-600 mb-2">
            Reviewing the risk assessment and recording the findings on an annual
            basis, or as a result of significant incidents/changes, is an
            essential part of the process.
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
            Appendix v: BAFE Certificate of Conformity
          </h3>
          <p className="text-slate-700 leading-relaxed">
            A Certificate of Conformity is a clear statement that the issuing
            organisation has produced a fire risk assessment for life safety
            that is suitable and sufficient and compliant with the BAFE SP205
            Scheme, the Fire Safety Order, and is certified by a traceable
            competent individual.
          </p>
        </div>
      </section>
    </main>
  );
}
