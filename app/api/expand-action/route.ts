import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { client, MODEL } from "@/lib/claude";

type PremisesInput = {
  name: string;
  address: string;
  use: string;
  responsible_person: string;
};

type FindingContext = {
  id: string;
  category: string;
  location: string;
  hazard_description: string;
  recommendations: string;
};

type RequestBody = {
  description: string;
  premises: PremisesInput;
  findings: FindingContext[];
  today: string; // DD/MM/YYYY
  job_type?: "fire" | "asbestos";
};

const EXPAND_ACTION_TOOL: Anthropic.Tool = {
  name: "record_follow_up_action",
  description:
    "Record a fully expanded follow-up remediation action based on a short description from the assessor.",
  input_schema: {
    type: "object" as const,
    properties: {
      date: {
        type: "string",
        description:
          "Date the action was taken in DD/MM/YYYY format. If the description doesn't specify, use today's date.",
      },
      action: {
        type: "string",
        description:
          "A detailed, professional description (2-3 sentences) of the remediation action taken. Expand on the assessor's short description with plausible specifics appropriate for a fire risk assessment report.",
      },
      by_whom: {
        type: "string",
        description:
          "The role/person who carried out the action (e.g. 'Maintenance contractor', 'Responsible Person', 'Fire safety officer'). Infer a sensible role from context — don't invent specific names.",
      },
      further_actions: {
        type: "string",
        description:
          "Any recommended follow-up work, inspections, or verifications needed. 1-2 sentences. If none are needed, write 'None required.'",
      },
      date_due: {
        type: "string",
        description:
          "Target completion date for further actions in DD/MM/YYYY format. Choose a reasonable window based on urgency of the related hazard (e.g. 2 weeks for high risk, 3 months for low risk). If no further action is needed, leave empty.",
      },
    },
    required: [
      "date",
      "action",
      "by_whom",
      "further_actions",
      "date_due",
    ],
  },
};

const SYSTEM_PROMPTS = {
  fire: `You are a fire safety assessor's assistant. The assessor has logged a short note describing a remediation action they took against a fire safety hazard. Expand that short note into a fully detailed entry for the follow-up actions log of a fire risk assessment report.

Use the provided list of hazard findings as context — where relevant, weave the related hazard reference into the action text itself (e.g. "addresses H-2.0"). Be professional, specific, and plausible — do not invent named individuals. Match the tone and detail level expected in UK fire risk assessment documentation.`,
  asbestos: `You are a UKATA-trained asbestos surveyor's assistant. The surveyor has logged a short note describing a management action taken against a suspected or known asbestos-containing material (ACM). Expand that short note into a fully detailed entry for the follow-up actions log of an asbestos management survey.

Use the provided list of ACM findings as context — where relevant, weave the related finding reference into the action text itself (e.g. "addresses H-2.0"). Actions should reflect HSG264 / Control of Asbestos Regulations 2012 terminology — labelling, encapsulation, air monitoring, licensed removal by an HSE-licensed contractor, updates to the asbestos register, or management plan revisions. Be professional, specific, and plausible — do not invent named individuals.`,
} as const;

export async function POST(req: NextRequest) {
  try {
    const body: RequestBody = await req.json();

    if (!body.description || body.description.trim() === "") {
      return NextResponse.json(
        { error: "Description is required" },
        { status: 400 },
      );
    }

    const premisesContext = [
      `Premises: ${body.premises.name}`,
      `Address: ${body.premises.address}`,
      `Use: ${body.premises.use}`,
      `Responsible Person: ${body.premises.responsible_person}`,
    ].join("\n");

    const findingsContext =
      body.findings.length > 0
        ? body.findings
            .map(
              (f) =>
                `- ${f.id} [${f.category}] @ ${f.location || "unspecified"}: ${f.hazard_description} — Recommended: ${f.recommendations}`,
            )
            .join("\n")
        : "(No recorded hazard findings for this job.)";

    const userMessage = `Today's date: ${body.today}

${premisesContext}

Recorded hazard findings:
${findingsContext}

Assessor's short note about the action taken:
"${body.description}"

Expand this into a full follow-up action entry. If a hazard finding is clearly related, mention its reference (e.g. H-2.0) in the action text.`;

    const jobType = body.job_type === "asbestos" ? "asbestos" : "fire";

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPTS[jobType],
      tools: [EXPAND_ACTION_TOOL],
      tool_choice: { type: "tool", name: "record_follow_up_action" },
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
    console.error("expand-action error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
