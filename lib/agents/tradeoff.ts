import { parseAndValidate } from "./helpers";
import { tradeoffSchema } from "@/lib/schemas/agents";
import { TRADEOFF_SYSTEM_PROMPT } from "@/lib/llm/prompts";
import type { DecisionInput } from "@/types";

export async function runTradeoffAgent(
  input: DecisionInput,
  optionsOutput: { options: Array<{ name: string }> }
) {
  const optionNames = optionsOutput.options.map(o => o.name).join(", ");
  const userPrompt = `Score options against criteria for this decision:

Decision: ${input.title}
Goal: ${input.goal}
Constraints: ${input.constraints}
Options: ${optionNames}
Risk Tolerance: ${input.riskTolerance}
Current Leaning: ${input.currentLeaning}

Return valid JSON with: criteria (array), scores (array of {option, criterionScores, totalScore}), keyTradeoffs (array), strongestOption. Score each option 1-5 per criterion.`;
  return parseAndValidate(TRADEOFF_SYSTEM_PROMPT, userPrompt, tradeoffSchema);
}
