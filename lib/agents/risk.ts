import { parseAndValidate } from "./helpers";
import { riskSchema } from "@/lib/schemas/agents";
import { RISK_SYSTEM_PROMPT } from "@/lib/llm/prompts";
import type { DecisionInput } from "@/types";

export async function runRiskAgent(
  input: DecisionInput,
  optionsOutput: { options: Array<{ name: string }> }
) {
  const optionNames = optionsOutput.options.map(o => o.name).join(", ");
  const userPrompt = `Assess risks for this decision:

Decision: ${input.title}
Background: ${input.background}
Goal: ${input.goal}
Options: ${optionNames}
Constraints: ${input.constraints}
Risk Tolerance: ${input.riskTolerance}

Return valid JSON with risks array (each with option, risk, likelihood (low/medium/high), impact (low/medium/high), mitigation).`;
  return parseAndValidate(RISK_SYSTEM_PROMPT, userPrompt, riskSchema);
}
