import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { client, MODEL } from "@/lib/claude";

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
              description: "Description of the fire safety measure and its location, including bullet points for sub-items.",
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
            current_risk: {
              type: "object",
              properties: {
                likelihood: { type: "number" },
                severity: { type: "number" },
                overall: { type: "number" },
              },
              required: ["likelihood", "severity", "overall"],
            },
            recommendations: { type: "string", description: "Recommended actions." },
            residual_risk: {
              type: "object",
              properties: {
                likelihood: { type: "number" },
                severity: { type: "number" },
                overall: { type: "number" },
              },
              required: ["likelihood", "severity", "overall"],
            },
          },
          required: ["category", "location", "hazard_description", "persons_affected", "existing_controls", "current_risk", "recommendations", "residual_risk"],
        },
      },
    },
    required: ["findings"],
  },
};

const SYSTEM_PROMPTS = {
  measures: `You are a fire safety assessor's assistant. Analyse the photograph and identify all fire safety measures in place — detection systems, suppression, emergency lighting, escape routes, signage, fire doors, etc. Be specific about locations and include details like system types, coverage areas, and equipment specifications where visible.`,
  hazards: `You are a fire safety assessor's assistant. Analyse the photograph and identify fire safety hazards, deficiencies, or concerns. For each finding, assess risk using a 1-5 scale for likelihood and severity. Overall = likelihood × severity mapped to 1-5 bands (1-2→1, 3-6→2, 7-12→3, 13-18→4, 19-25→5). Be specific and professional.`,
};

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

    const premisesContext = [
      `Premises: ${body.premises.name}`,
      `Address: ${body.premises.address}`,
      `Use: ${body.premises.use}`,
      `Responsible Person: ${body.premises.responsible_person}`,
    ].join("\n");

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM_PROMPTS[body.extract],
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

    return NextResponse.json(toolBlock.input);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("extract-from-image error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
