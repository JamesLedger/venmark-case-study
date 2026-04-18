import { NextRequest, NextResponse } from "next/server";
import { client, MODEL, SYSTEM_PROMPT, TOOL_SCHEMA } from "@/lib/claude";

type PremisesInput = {
  name: string;
  address: string;
  use: string;
  responsible_person: string;
};

type RequestBody = {
  data_url: string;
  location_hint: string;
  premises: PremisesInput;
};

export async function POST(req: NextRequest) {
  try {
    const body: RequestBody = await req.json();

    const match = body.data_url.match(
      /^data:(image\/[a-zA-Z+]+);base64,(.+)$/
    );
    if (!match) {
      return NextResponse.json(
        { error: "Invalid data URL format" },
        { status: 400 }
      );
    }

    const mediaType = match[1] as
      | "image/jpeg"
      | "image/png"
      | "image/gif"
      | "image/webp";
    const imageData = match[2];

    const premisesContext = [
      `Premises: ${body.premises.name}`,
      `Address: ${body.premises.address}`,
      `Use: ${body.premises.use}`,
      `Responsible Person: ${body.premises.responsible_person}`,
      body.location_hint
        ? `Location hint for this photo: ${body.location_hint}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      tools: [TOOL_SCHEMA],
      tool_choice: { type: "tool", name: "record_photo_analysis" },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: imageData,
              },
            },
            {
              type: "text",
              text: premisesContext,
            },
          ],
        },
      ],
    });

    const toolBlock = response.content.find(
      (block) => block.type === "tool_use"
    );
    if (!toolBlock || toolBlock.type !== "tool_use") {
      return NextResponse.json(
        { error: "No tool use block in response" },
        { status: 500 }
      );
    }

    return NextResponse.json(toolBlock.input);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("analyse-photo error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
