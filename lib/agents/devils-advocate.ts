import { parseAndValidate } from "./helpers";
import { devilsAdvocateSchema } from "@/lib/schemas/agents";
import { DEVILS_ADVOCATE_SYSTEM_PROMPT } from "@/lib/llm/prompts";
import type { DecisionInput } from "@/types";

export async function runDevilsAdvocateAgent(input: DecisionInput) {
  const userPrompt = `Challenge the current leaning for this decision:

Decision: ${input.title}
Background: ${input.background}
Goal: ${input.goal}
Constraints: ${input.constraints}
Current Leaning: ${input.currentLeaning}
Options: ${input.options.join(", ")}

Return valid JSON with: challengedLeaning, weakAssumptions (array), biases (array of {bias, description}), whatCouldMakePreferredWrong. Be critical and rigorous.`;
  return parseAndValidate(DEVILS_ADVOCATE_SYSTEM_PROMPT, userPrompt, devilsAdvocateSchema);
}
