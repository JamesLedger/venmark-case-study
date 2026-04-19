import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { client, MODEL } from "@/lib/claude";

type PremisesInput = {
  name: string;
  address: string;
  use: string;
  responsible_person: string;
  property_description: string;
};

type FindingContext = {
  id: string;
  category: string;
  location: string;
  hazard_description: string;
  current_risk_label: string; // e.g. "Low", "Medium", "High"
  recommendations: string;
};

type MeasureContext = {
  ref: string;
  description: string;
};

type ActionContext = {
  ref: string;
  action: string;
};

type RequestBody = {
  premises: PremisesInput;
  assessment_date: string;
  assessor_name: string;
  measures: MeasureContext[];
  findings: FindingContext[];
  actions: ActionContext[];
  job_type?: "fire" | "asbestos";
};

const TOOL: Anthropic.Tool = {
  name: "record_job_summary",
  description:
    "Record a narrative summary of the fire risk assessment findings.",
  input_schema: {
    type: "object" as const,
    properties: {
      summary: {
        type: "string",
        description:
          "A 2-4 paragraph narrative describing the overall condition of the premises and the key findings from the fire risk assessment. Start with a high-level assessment of the building and its fire safety posture. Then discuss the most material hazards (prioritising higher-risk ones), followed by the measures already in place and any remediation completed. Close with an overall risk summary. Write in professional UK fire risk assessment style — third person, past/present tense, no bullet points, no headings, no markdown.",
      },
    },
    required: ["summary"],
  },
};

const SYSTEM_PROMPTS = {
  fire: `You are a fire safety assessor's assistant. Write the narrative findings summary section of a UK fire risk assessment report. Use only the information provided — do not invent details. Be concise, professional, and specific. No bullet points, no markdown, no headings.`,
  asbestos: `You are a UKATA-trained asbestos surveyor's assistant. Write the narrative findings summary section of a UK asbestos management survey report (HSG264). Focus on the presence, condition and accessibility of suspected asbestos-containing materials (ACMs), the adequacy of existing management arrangements (register, labelling, condition monitoring), and any priority actions required. Use only the information provided — do not invent details. Be concise, professional, and specific. No bullet points, no markdown, no headings.`,
} as const;

export async function POST(req: NextRequest) {
  try {
    const body: RequestBody = await req.json();

    const premisesContext = [
      `Premises: ${body.premises.name}`,
      `Address: ${body.premises.address}`,
      `Use: ${body.premises.use}`,
      `Responsible Person: ${body.premises.responsible_person}`,
      body.premises.property_description
        ? `Property description: ${body.premises.property_description}`
        : "",
      `Assessment date: ${body.assessment_date}`,
      `Assessor: ${body.assessor_name}`,
    ]
      .filter(Boolean)
      .join("\n");

    const measuresContext =
      body.measures.length > 0
        ? body.measures.map((m) => `- ${m.ref}: ${m.description}`).join("\n")
        : "(None recorded.)";

    const findingsContext =
      body.findings.length > 0
        ? body.findings
            .map(
              (f) =>
                `- ${f.id} [${f.category}] @ ${f.location || "unspecified"} — Risk: ${f.current_risk_label}. ${f.hazard_description} Recommendation: ${f.recommendations}`,
            )
            .join("\n")
        : "(No hazards recorded.)";

    const actionsContext =
      body.actions.length > 0
        ? body.actions.map((a) => `- ${a.ref}: ${a.action}`).join("\n")
        : "(No follow-up actions recorded.)";

    const userMessage = `${premisesContext}

Fire safety measures in place:
${measuresContext}

Hazard findings:
${findingsContext}

Follow-up actions taken since the assessment:
${actionsContext}

Write the narrative findings summary for this report.`;

    const jobType = body.job_type === "asbestos" ? "asbestos" : "fire";

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1536,
      system: SYSTEM_PROMPTS[jobType],
      tools: [TOOL],
      tool_choice: { type: "tool", name: "record_job_summary" },
      messages: [{ role: "user", content: userMessage }],
    });

    const toolBlock = response.content.find(
      (block) => block.type === "tool_use",
    );
    if (!toolBlock || toolBlock.type !== "tool_use") {
      return NextResponse.json(
        { error: "No tool use block in response" },
        { status: 500 },
      );
    }

    return NextResponse.json(toolBlock.input);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("generate-description error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
