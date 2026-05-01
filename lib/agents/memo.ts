import { parseAndValidate } from "./helpers";
import { memoSchema } from "@/lib/schemas/agents";
import { MEMO_SYSTEM_PROMPT } from "@/lib/llm/prompts";

export async function runMemoAgent(
  decisionInput: Record<string, unknown>,
  allOutputs: Record<string, unknown>
) {
  const userPrompt = `Synthesise the following analysis into a final decision memo:

=== DECISION CONTEXT ===
${JSON.stringify(decisionInput, null, 2)}

=== FRAMING OUTPUT ===
${JSON.stringify(allOutputs.framing, null, 2)}

=== OPTIONS OUTPUT ===
${JSON.stringify(allOutputs.options, null, 2)}

=== TRADE-OFF OUTPUT ===
${JSON.stringify(allOutputs.tradeoff, null, 2)}

=== RISK OUTPUT ===
${JSON.stringify(allOutputs.risk, null, 2)}

=== DEVIL'S ADVOCATE OUTPUT ===
${JSON.stringify(allOutputs.devilsAdvocate, null, 2)}

Return valid JSON with: executiveSummary, recommendation, optionsConsidered, evaluationCriteria, tradeoffTable, risksAndMitigations, keyAssumptions, whatWouldChangeDecision, confidenceScore (0-100), nextActions.`;
  return parseAndValidate(MEMO_SYSTEM_PROMPT, userPrompt, memoSchema);
}
