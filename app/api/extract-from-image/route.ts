import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { client, MODEL } from "@/lib/claude";
import { riskOverall } from "@/lib/risk";
import {
  ASBESTOS_CATEGORIES,
  FIRE_CATEGORIES,
  JobType,
} from "@/lib/types";

type PremisesInput = {
  name: string;
  address: string;
  use: string;
  responsible_person: string;
};

type RequestBody = {
  data_url: string;
  premises: PremisesInput;
  extract: "measures" | "hazards";
  job_type?: JobType;
};

const MEASURES_TOOL: Anthropic.Tool = {
  name: "record_measures",
  description: "Record fire safety measures identified in the photograph.",
  input_schema: {
    type: "object" as const,
    properties: {
      measures: {
        type: "array",
        items: {
          type: "object",
          properties: {
            description: {
              type: "string",
              description:
                "Brief 1-2 sentence description of the measure and its location.",
            },
          },
          required: ["description"],
        },
        description: "List of fire safety measures visible in the photograph.",
      },
    },
    required: ["measures"],
  },
};

// Risk block only captures the inputs (likelihood / severity). `overall` is
// computed server-side via `riskOverall` so the UI and the report can never
// disagree with the model about the mapping.
const riskInput = {
  type: "object" as const,
  properties: {
    likelihood: {
      type: "number" as const,
      description: "Likelihood rating on a 1-5 scale (1 = very unlikely, 5 = almost certain).",
    },
    severity: {
      type: "number" as const,
      description: "Severity rating on a 1-5 scale (1 = minor, 5 = catastrophic).",
    },
  },
  required: ["likelihood", "severity"],
};

const HAZARDS_TOOL: Anthropic.Tool = {
  name: "record_hazards",
  description: "Record fire safety hazards identified in the photograph.",
  input_schema: {
    type: "object" as const,
    properties: {
      findings: {
        type: "array",
        items: {
          type: "object",
          properties: {
            category: { type: "string", description: "Fire safety category." },
            location: { type: "string", description: "Specific location within the premises." },
            hazard_description: { type: "string", description: "Description of the hazard." },
            persons_affected: { type: "string", description: "Who could be affected." },
            existing_controls: { type: "string", description: "Any existing controls observed." },
            current_risk: riskInput,
            recommendations: { type: "string", description: "Recommended actions." },
            residual_risk: riskInput,
          },
          required: [
            "category",
            "location",
            "hazard_description",
            "persons_affected",
            "existing_controls",
            "current_risk",
            "recommendations",
            "residual_risk",
          ],
        },
      },
    },
    required: ["findings"],
  },
};

const categoryList = (cats: readonly string[]) => cats.join(", ");

const SYSTEM_PROMPTS = {
  fire: {
    measures: `You are a fire safety assessor's assistant. Analyse the photograph and identify fire safety measures in place. Keep each measure description to 1-2 sentences maximum — just state what the measure is and where it is.`,
    hazards: `You are a fire safety assessor's assistant. Analyse the photograph and identify fire safety hazards, deficiencies, or concerns. For each finding, rate likelihood and severity on a 1-5 scale (1 = very low, 5 = very high). Be specific and professional. Category must be exactly one of: ${categoryList(FIRE_CATEGORIES)}.`,
  },
  asbestos: {
    measures: `You are a UKATA-trained asbestos surveyor's assistant working to HSG264. Analyse the photograph and identify asbestos management controls already in place (warning labels, asbestos registers on display, encapsulation, sealed access hatches, maintenance signage). Keep each description to 1-2 sentences maximum — just state what the control is and where it is. Do not describe generic building features.`,
    hazards: `You are a UKATA-trained asbestos surveyor's assistant working to HSG264 (Asbestos: The Survey Guide). Analyse the photograph and identify suspected asbestos-containing materials (ACMs) or management deficiencies. Treat any material that COULD plausibly contain asbestos based on age, type or appearance as a presumed ACM and record it accordingly — samples are not taken during management surveys. For each finding, rate likelihood (of fibre release) and severity (of exposure) on a 1-5 scale. Be specific and professional. Category must be exactly one of: ${categoryList(ASBESTOS_CATEGORIES)}.`,
  },
} as const;

type RiskInput = { likelihood: number; severity: number };

type RawFinding = {
  category: string;
  location: string;
  hazard_description: string;
  persons_affected: string;
  existing_controls: string;
  current_risk: RiskInput;
  recommendations: string;
  residual_risk: RiskInput;
};

function withOverall(risk: RiskInput) {
  return {
    likelihood: risk.likelihood,
    severity: risk.severity,
    overall: riskOverall(risk.likelihood, risk.severity),
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: RequestBody = await req.json();

    const match = body.data_url.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: "Invalid data URL format" }, { status: 400 });
    }

    const mediaType = match[1] as "image/jpeg" | "image/png" | "image/gif" | "image/webp";
    const imageData = match[2];

    const tool = body.extract === "measures" ? MEASURES_TOOL : HAZARDS_TOOL;
    const toolName = body.extract === "measures" ? "record_measures" : "record_hazards";
    const jobType: JobType = body.job_type === "asbestos" ? "asbestos" : "fire";

    const premisesContext = [
      `Premises: ${body.premises.name}`,
      `Address: ${body.premises.address}`,
      `Use: ${body.premises.use}`,
      `Responsible Person: ${body.premises.responsible_person}`,
    ].join("\n");

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPTS[jobType][body.extract],
      tools: [tool],
      tool_choice: { type: "tool", name: toolName },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: mediaType, data: imageData },
            },
            { type: "text", text: premisesContext },
          ],
        },
      ],
    });

    const toolBlock = response.content.find((block) => block.type === "tool_use");
    if (!toolBlock || toolBlock.type !== "tool_use") {
      return NextResponse.json({ error: "No tool use block in response" }, { status: 500 });
    }

    if (body.extract === "hazards") {
      const raw = toolBlock.input as { findings: RawFinding[] };
      return NextResponse.json({
        findings: raw.findings.map((f) => ({
          ...f,
          current_risk: withOverall(f.current_risk),
          residual_risk: withOverall(f.residual_risk),
        })),
      });
    }

    return NextResponse.json(toolBlock.input);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("extract-from-image error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
