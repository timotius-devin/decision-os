"use client";

import { useState, useEffect, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { AgentTrace } from "@/components/agent-trace";
import { DecisionMemo } from "@/components/decision-memo";
import { OutcomeForm } from "@/components/outcome-form";
import { AnalysisProgress } from "@/components/analysis-progress";
import { ArrowLeft, Sparkles, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ConfidenceBadge } from "@/components/confidence-badge";
import { calculateCost, formatCost } from "@/lib/llm/pricing";
import Link from "next/link";

interface AgentOutput {
  agentType: string;
  content: unknown;
  status: string;
  error?: string | null;
  tokensInput?: number | null;
  tokensOutput?: number | null;
}

interface Decision {
  id: string;
  mode: string;
  title: string;
  background: string;
  goal: string;
  constraints: string;
  options: string;
  stakeholders: string;
  timeHorizon: string;
  riskTolerance: string;
  currentLeaning: string;
  deadline?: string | null;
  status: string;
  confidenceScore?: number | null;
  createdAt: Date;
  updatedAt: Date;
  agentOutputs: AgentOutput[];
}

interface AnalysisTabsProps {
  initialDecision: Decision;
}

const AGENT_LABELS: Record<string, string> = {
  framing: "Framing Agent",
  options: "Options Agent",
  tradeoff: "Trade-off Agent",
  risk: "Risk Agent",
  devilsAdvocate: "Devil's Advocate",
  memo: "Memo Agent",
};

const AGENT_TYPES = ["framing", "options", "tradeoff", "risk", "devilsAdvocate", "memo"];

export function AnalysisTabs({ initialDecision }: AnalysisTabsProps) {
  const [decision, setDecision] = useState<Decision>(initialDecision);
  const [tab, setTab] = useState(initialDecision.status === "analysed" ? "analysis" : "input");
  const [isRunning, setIsRunning] = useState(false);
  const defaultTab = initialDecision.status === "analysed" ? "analysis" : "input";

  const poll = useCallback(async () => {
    try {
      const res = await fetch(`/api/decisions/${decision.id}`);
      if (!res.ok) return;
      const data = await res.json();
      setDecision(data);

      const hasRunning = data.agentOutputs?.some((o: AgentOutput) => o.status === "running");
      if (data.status === "analysed" && !hasRunning) {
        setIsRunning(false);
      }
    } catch {
      // silent
    }
  }, [decision.id]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(poll, 2000);
    return () => clearInterval(interval);
  }, [isRunning, poll]);

  async function runAnalysis() {
    if (isRunning) return;
    setTab("analysis");
    setIsRunning(true);

    try {
      await fetch(`/api/decisions/${decision.id}/analyze`, { method: "POST" });
    } catch {
      setIsRunning(false);
    }
  }

  const hasAgentOutputs = decision.agentOutputs?.length > 0;
  const hasRunningStatus = decision.agentOutputs?.some((o) => o.status === "running");
  const isComplete = decision.status === "analysed" && !hasRunningStatus;

  const parsedOutputs = decision.agentOutputs?.map((o) => ({
    agentType: o.agentType,
    content: typeof o.content === "string" ? JSON.parse(o.content) : o.content,
    status: o.status,
    error: o.error,
  })) ?? [];

  const agentProgressItems = AGENT_TYPES.map((type) => {
    const output = decision.agentOutputs?.find((o) => o.agentType === type);
    return {
      agentType: type,
      status: output?.status ?? "pending",
      label: AGENT_LABELS[type] ?? type,
    };
  });

  const memoOutput = decision.agentOutputs?.find((o) => o.agentType === "memo");
  const parsedMemoContent = memoOutput
    ? typeof memoOutput.content === "string"
      ? JSON.parse(memoOutput.content)
      : memoOutput.content
    : null;

  const options = JSON.parse(decision.options || "[]") as string[];
  const stakeholders = JSON.parse(decision.stakeholders || "[]") as string[];

  const totalTokensInput = decision.agentOutputs?.reduce((sum, o) => sum + (o.tokensInput ?? 0), 0) ?? 0;
  const totalTokensOutput = decision.agentOutputs?.reduce((sum, o) => sum + (o.tokensOutput ?? 0), 0) ?? 0;
  const model = process.env.NEXT_PUBLIC_ANTHROPIC_MODEL || "claude-sonnet-4-20250514";
  const totalCost = calculateCost(model, totalTokensInput, totalTokensOutput);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{decision.title}</h1>
          <div className="flex items-center gap-3 mt-2">
            <Badge variant={decision.status === "analysed" ? "default" : "secondary"}>
              {decision.status.charAt(0).toUpperCase() + decision.status.slice(1)}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Created {new Date(decision.createdAt).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}
            </span>
            {decision.confidenceScore != null && (
              <ConfidenceBadge score={decision.confidenceScore} size="sm" />
            )}
          </div>
        </div>

        <Button onClick={runAnalysis} disabled={isRunning || decision.status !== "draft"}>
          {isRunning ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 mr-2" />
          )}
          {isRunning ? "Analysing..." : "Run Analysis"}
        </Button>
      </div>

      {isComplete && totalTokensInput > 0 && (
        <div className="flex items-center gap-4 text-sm text-muted-foreground p-3 rounded-lg bg-muted/30 border">
          <span>{totalTokensInput.toLocaleString()} input · {totalTokensOutput.toLocaleString()} output tokens</span>
          <span className="font-medium text-foreground">{formatCost(totalCost)} USD</span>
        </div>
      )}

      <Tabs value={tab} onValueChange={setTab} defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="input">Input</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          <TabsTrigger value="memo">Memo</TabsTrigger>
          <TabsTrigger value="outcome">Outcome</TabsTrigger>
        </TabsList>

        <TabsContent value="input">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Background</h3>
                <p className="mt-1">{decision.background}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Goal</h3>
                <p className="mt-1">{decision.goal}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Constraints</h3>
                <p className="mt-1">{decision.constraints}</p>
              </div>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Options</h3>
                <ul className="mt-1 list-disc list-inside">
                  {options.map((option, i) => <li key={i}>{option}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Stakeholders</h3>
                <ul className="mt-1 list-disc list-inside">
                  {stakeholders.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Time Horizon</h3>
                <p className="mt-1">{decision.timeHorizon}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Risk Tolerance</h3>
                <p className="mt-1 capitalize">{decision.riskTolerance}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Current Leaning</h3>
                <p className="mt-1">{decision.currentLeaning}</p>
              </div>
              {decision.deadline && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Deadline</h3>
                  <p className="mt-1">{new Date(decision.deadline).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="analysis">
          {!hasAgentOutputs && decision.status === "draft" && (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <Sparkles className="h-12 w-12 text-muted-foreground" />
              <h3 className="text-lg font-semibold">Ready to Analyse</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Your decision is ready for AI analysis. Click the Run Analysis button above to get started.
              </p>
            </div>
          )}

          {hasAgentOutputs && hasRunningStatus && (
            <AnalysisProgress agents={agentProgressItems} />
          )}

          {hasAgentOutputs && !hasRunningStatus && isComplete && (
            <AgentTrace outputs={parsedOutputs} />
          )}

          {hasAgentOutputs && !hasRunningStatus && decision.status === "draft" && (
            <AnalysisProgress agents={agentProgressItems} />
          )}
        </TabsContent>

        <TabsContent value="memo">
          {parsedMemoContent ? (
            <DecisionMemo memo={parsedMemoContent} />
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <h3 className="text-lg font-semibold text-muted-foreground">No memo generated yet</h3>
              <p className="text-sm text-muted-foreground">Complete the analysis first.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="outcome">
          <OutcomeForm decisionId={decision.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
