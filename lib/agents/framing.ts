import { parseAndValidate } from "./helpers";
import { framingSchema } from "@/lib/schemas/agents";
import { FRAMING_SYSTEM_PROMPT } from "@/lib/llm/prompts";
import type { DecisionInput } from "@/types";

export async function runFramingAgent(input: DecisionInput) {
  const userPrompt = `Analyse this decision context and frame it clearly:

Title: ${input.title}
Background: ${input.background}
Goal: ${input.goal}
Constraints: ${input.constraints}
Options: ${input.options.join(", ")}
Stakeholders: ${input.stakeholders.join(", ")}
Time Horizon: ${input.timeHorizon}
Risk Tolerance: ${input.riskTolerance}
Current Leaning: ${input.currentLeaning}

Return valid JSON with fields: clarifiedProblem, rewrittenDecision, missingContext (array), keyAssumptions (array).`;
  return parseAndValidate(FRAMING_SYSTEM_PROMPT, userPrompt, framingSchema);
}
