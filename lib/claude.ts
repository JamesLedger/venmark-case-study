import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-haiku-4-5-20251001";

export const client = new Anthropic();

export const SYSTEM_PROMPT = `You are a fire safety assessor's assistant. You analyse photographs taken during fire risk assessments of buildings.

Given a photograph and context about the premises, you must:
1. Describe what the photograph shows.
2. Identify which fire safety categories the photograph is relevant to.
3. Identify specific fire safety findings — hazards, deficiencies, or positive observations.

For each finding, assess risk using a 1-5 scale for likelihood, severity, and overall risk (overall = likelihood x severity, capped at 25, then mapped to 1-5 where 1-5=1, 6-10=2, 11-15=3, 16-20=4, 21-25=5).

Be specific, professional, and concise. Reference the location shown in the photograph.`;

export const TOOL_SCHEMA: Anthropic.Tool = {
  name: "record_photo_analysis",
  description:
    "Record the analysis of a fire safety photograph, including description, categories addressed, and findings.",
  input_schema: {
    type: "object" as const,
    properties: {
      image_description: {
        type: "string",
        description:
          "A concise description of what the photograph shows, including the location and any visible fire safety features or hazards.",
      },
      categories_addressed: {
        type: "array",
        items: { type: "string" },
        description:
          "List of fire safety categories this photograph is relevant to. Must be from: Means of Escape, Fire Detection and Warning Systems, Fire Fighting Equipment, Emergency Lighting, Signs and Notices, Structural Fire Protection, Surface Spread of Flame, Housekeeping and Maintenance, Management of Fire Safety, Arson Prevention.",
      },
      findings: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: {
              type: "string",
              description: "Finding ID in format N.M (e.g. 1.1, 1.2)",
            },
            category: {
              type: "string",
              description: "The fire safety category this finding belongs to.",
            },
            location: {
              type: "string",
              description: "Specific location within the premises.",
            },
            hazard_description: {
              type: "string",
              description: "Description of the hazard or observation.",
            },
            persons_affected: {
              type: "string",
              description:
                "Who could be affected (e.g. 'All occupants', 'Residents of upper floors').",
            },
            existing_controls: {
              type: "string",
              description: "Any existing fire safety controls observed.",
            },
            current_risk: {
              type: "object",
              properties: {
                likelihood: { type: "number" },
                severity: { type: "number" },
                overall: { type: "number" },
              },
              required: ["likelihood", "severity", "overall"],
            },
            recommendations: {
              type: "string",
              description: "Recommended actions to reduce the risk.",
            },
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
          required: [
            "id",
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
        description: "List of fire safety findings from this photograph.",
      },
    },
    required: ["image_description", "categories_addressed", "findings"],
  },
};
