import { parseAndValidate } from "./helpers";
import { optionsSchema } from "@/lib/schemas/agents";
import { OPTIONS_SYSTEM_PROMPT } from "@/lib/llm/prompts";
import type { DecisionInput } from "@/types";

export async function runOptionsAgent(input: DecisionInput) {
  const userPrompt = `List and analyse options for this decision:

Title: ${input.title}
Background: ${input.background}
Goal: ${input.goal}
Constraints: ${input.constraints}
Current Options Being Considered: ${input.options.join(", ")}
Current Leaning: ${input.currentLeaning}

Return valid JSON with options array (each with name, description, whenItMakesSense), including a "do nothing" option if not already present.`;
  return parseAndValidate(OPTIONS_SYSTEM_PROMPT, userPrompt, optionsSchema);
}
