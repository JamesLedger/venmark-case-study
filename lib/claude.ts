import Anthropic from "@anthropic-ai/sdk";

export const MODEL =
  process.env.CLAUDE_MODEL ?? "claude-haiku-4-5-20251001";

export const client = new Anthropic();
