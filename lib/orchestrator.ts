import { db } from "@/lib/db";
import { runFramingAgent } from "@/lib/agents/framing";
import { runOptionsAgent } from "@/lib/agents/options";
import { runTradeoffAgent } from "@/lib/agents/tradeoff";
import { runRiskAgent } from "@/lib/agents/risk";
import { runDevilsAdvocateAgent } from "@/lib/agents/devils-advocate";
import { runMemoAgent } from "@/lib/agents/memo";
import { isLLMConfigured } from "@/lib/llm/client";
import type { DecisionInput, AgentType } from "@/types";

async function saveAgentOutput(
  decisionId: string,
  agentType: AgentType,
  content: unknown,
  status: string = "completed",
  error?: string,
  tokensInput?: number,
  tokensOutput?: number
) {
  await db.agentOutput.create({
    data: {
      decisionId,
      agentType,
      content: JSON.stringify(content),
      status,
      error,
      tokensInput,
      tokensOutput,
    },
  });
}

interface AgentResult {
  agentType: AgentType;
  success: boolean;
  output?: unknown;
  error?: string;
  tokensInput?: number;
  tokensOutput?: number;
}

async function runAgent(
  decisionId: string,
  agentType: AgentType,
  fn: () => Promise<{ data: unknown; usage: { inputTokens: number; outputTokens: number } }>
): Promise<AgentResult> {
  try {
    const { data, usage } = await fn();
    await saveAgentOutput(decisionId, agentType, data, "completed", undefined, usage.inputTokens, usage.outputTokens);
    return { agentType, success: true, output: data, tokensInput: usage.inputTokens, tokensOutput: usage.outputTokens };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    await saveAgentOutput(decisionId, agentType, { error: message }, "error", message);
    return { agentType, success: false, error: message };
  }
}

export async function runAnalysisPipeline(decisionId: string) {
  const decision = await db.decision.findUniqueOrThrow({
    where: { id: decisionId },
  });

  if (!isLLMConfigured()) {
    throw new Error(
      "ANTHROPIC_API_KEY is not configured. Copy .env.example to .env and add your key."
    );
  }

  const input: DecisionInput = {
    title: decision.title,
    background: decision.background,
    goal: decision.goal,
    constraints: decision.constraints,
    options: JSON.parse(decision.options),
    stakeholders: JSON.parse(decision.stakeholders),
    timeHorizon: decision.timeHorizon,
    riskTolerance: decision.riskTolerance,
    currentLeaning: decision.currentLeaning,
    deadline: decision.deadline || undefined,
  };

  const r1 = await runAgent(decisionId, "framing", () =>
    runFramingAgent(input)
  );
  if (!r1.success) throw new Error(`Framing agent failed: ${r1.error}`);

  const r2 = await runAgent(decisionId, "options", () =>
    runOptionsAgent(input)
  );
  if (!r2.success) throw new Error(`Options agent failed: ${r2.error}`);

  const optionsOutput = r2.output as { options: Array<{ name: string }> };

  const r3 = await runAgent(decisionId, "tradeoff", () =>
    runTradeoffAgent(input, optionsOutput)
  );

  const r4 = await runAgent(decisionId, "risk", () =>
    runRiskAgent(input, optionsOutput)
  );

  const r5 = await runAgent(decisionId, "devilsAdvocate", () =>
    runDevilsAdvocateAgent(input)
  );

  const allOutputs = {
    framing: r1.success ? r1.output : null,
    options: r2.success ? r2.output : null,
    tradeoff: r3.success ? r3.output : null,
    risk: r4.success ? r4.output : null,
    devilsAdvocate: r5.success ? r5.output : null,
  };

  const r6 = await runAgent(decisionId, "memo", () =>
    runMemoAgent({ ...input }, allOutputs)
  );

  const memoOutput = r6.success ? (r6.output as { confidenceScore?: number }) : null;

  await db.decision.update({
    where: { id: decisionId },
    data: {
      status: "analysed",
      confidenceScore: memoOutput?.confidenceScore ?? null,
    },
  });
}

export async function getAnalysisStatus(decisionId: string) {
  const outputs = await db.agentOutput.findMany({
    where: { decisionId },
    orderBy: { createdAt: "asc" },
    select: { agentType: true, status: true, error: true, tokensInput: true, tokensOutput: true },
  });
  return outputs;
}
