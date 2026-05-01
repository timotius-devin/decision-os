"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, Code, Eye, FileText, AlertTriangle } from "lucide-react";
import { TradeoffTable } from "@/components/tradeoff-table";
import { formatCost, calculateCost } from "@/lib/llm/pricing";
import type { AgentType } from "@/types";

interface AgentOutput {
  agentType: string;
  content: any;
  status: string;
  error?: string | null;
  tokensInput?: number | null;
  tokensOutput?: number | null;
}

interface AgentTraceProps {
  outputs: AgentOutput[];
}

const AGENT_META: Record<string, { label: string; description: string }> = {
  framing: { label: "Framing Agent", description: "Clarifies the real decision and surfaces assumptions" },
  options: { label: "Options Agent", description: "Lists available options and overlooked alternatives" },
  tradeoff: { label: "Trade-off Agent", description: "Scores options against evaluation criteria" },
  risk: { label: "Risk Agent", description: "Identifies risks, likelihood, impact, and mitigations" },
  devilsAdvocate: { label: "Devil's Advocate", description: "Challenges current leaning and identifies biases" },
  memo: { label: "Memo Agent", description: "Synthesises all outputs into a final recommendation" },
};

function LikelihoodBadge({ value }: { value: string }) {
  const color = value === "high" ? "bg-red-100 text-red-700 border-red-300" : value === "medium" ? "bg-yellow-100 text-yellow-700 border-yellow-300" : "bg-green-100 text-green-700 border-green-300";
  return <Badge className={cn("border", color)}>{value}</Badge>;
}

function FormattedContent({ agentType, content }: { agentType: string; content: any }) {
  if (content?.error && Object.keys(content).length === 1) {
    return (
      <div className="flex items-start gap-2 text-red-600">
        <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
        <p className="text-sm">{content.error}</p>
      </div>
    );
  }

  if (typeof content !== "object" || content === null) {
    return <p className="text-sm text-muted-foreground">{String(content)}</p>;
  }

  if (agentType === "framing") {
    return (
      <div className="space-y-4">
        {content.clarifiedProblem && (
          <div>
            <h4 className="text-sm font-medium mb-1">Clarified Problem</h4>
            <p className="text-sm text-muted-foreground">{content.clarifiedProblem}</p>
          </div>
        )}
        {content.rewrittenDecision && (
          <div>
            <h4 className="text-sm font-medium mb-1">Rewritten Decision</h4>
            <p className="text-sm text-muted-foreground">{content.rewrittenDecision}</p>
          </div>
        )}
        {content.keyAssumptions?.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-1">Key Assumptions</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground">
              {content.keyAssumptions.map((a: string, i: number) => <li key={i}>{a}</li>)}
            </ul>
          </div>
        )}
        {content.missingContext?.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-1">Missing Context</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground">
              {content.missingContext.map((c: string, i: number) => <li key={i}>{c}</li>)}
            </ul>
          </div>
        )}
      </div>
    );
  }

  if (agentType === "options") {
    return (
      <div className="space-y-3">
        {content.options?.map((opt: any, i: number) => (
          <div key={i} className="p-3 rounded-lg border bg-muted/30">
            <h4 className="text-sm font-semibold">{opt.name}</h4>
            <p className="text-sm text-muted-foreground mt-1">{opt.description}</p>
            {opt.whenItMakesSense && (
              <p className="text-xs text-muted-foreground mt-2 italic">When it makes sense: {opt.whenItMakesSense}</p>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (agentType === "tradeoff" && content?.criteria && content?.scores) {
    return <TradeoffTable criteria={content.criteria} scores={content.scores} />;
  }

  if (agentType === "risk") {
    return (
      <div className="space-y-3">
        {content.risks?.map((risk: any, i: number) => (
          <div key={i} className="p-3 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-sm font-semibold">{risk.risk}</h4>
              <span className="text-xs text-muted-foreground">({risk.option})</span>
            </div>
            <div className="flex items-center gap-2 text-xs mt-2">
              <span>Likelihood:</span>
              <LikelihoodBadge value={risk.likelihood} />
              <span>Impact:</span>
              <LikelihoodBadge value={risk.impact} />
            </div>
            {risk.mitigation && (
              <p className="text-xs text-muted-foreground mt-2 italic">Mitigation: {risk.mitigation}</p>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (agentType === "devilsAdvocate") {
    return (
      <div className="space-y-4">
        {content.challengedLeaning && (
          <div className="p-3 rounded-lg border-l-4 border-red-300 bg-red-50/50">
            <p className="text-sm text-red-800 italic">"{content.challengedLeaning}"</p>
          </div>
        )}
        {content.weakAssumptions?.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-1">Weak Assumptions</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground">
              {content.weakAssumptions.map((a: string, i: number) => <li key={i}>{a}</li>)}
            </ul>
          </div>
        )}
        {content.biases?.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-1">Identified Biases</h4>
            <div className="space-y-2">
              {content.biases.map((b: any, i: number) => (
                <div key={i} className="p-2 rounded bg-muted/30">
                  <span className="text-sm font-semibold">{b.bias}</span>
                  <p className="text-xs text-muted-foreground mt-1">{b.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {content.whatCouldMakePreferredWrong && (
          <div>
            <h4 className="text-sm font-medium mb-1">What Could Make Your Preferred Option Wrong</h4>
            <p className="text-sm text-muted-foreground">{content.whatCouldMakePreferredWrong}</p>
          </div>
        )}
      </div>
    );
  }

  if (agentType === "memo") {
    return (
      <div className="space-y-4">
        {content.executiveSummary && (
          <div>
            <h4 className="text-sm font-medium mb-1">Executive Summary</h4>
            <p className="text-sm text-muted-foreground">{content.executiveSummary}</p>
          </div>
        )}
        {content.recommendation && (
          <div className="p-3 rounded-lg border bg-primary/5">
            <h4 className="text-sm font-medium mb-1">Recommendation</h4>
            <p className="text-sm font-semibold">
              {typeof content.recommendation === "string" ? content.recommendation : content.recommendation.name ?? JSON.stringify(content.recommendation)}
            </p>
          </div>
        )}
        {content.confidenceScore != null && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Confidence:</span>
            <span className="text-sm">{content.confidenceScore}%</span>
          </div>
        )}
        {content.keyAssumptions?.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-1">Key Assumptions</h4>
            <ul className="list-disc list-inside text-sm text-muted-foreground">
              {content.keyAssumptions.map((a: string, i: number) => <li key={i}>{a}</li>)}
            </ul>
          </div>
        )}
        {content.nextActions?.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-1">Next Actions</h4>
            <div className="space-y-2">
              {content.nextActions.map((a: any, i: number) => (
                <div key={i} className="text-sm text-muted-foreground">
                  {typeof a === "string" ? (
                    <span>• {a}</span>
                  ) : (
                    <div>
                      <span className="font-medium">{a.action ?? a.name ?? JSON.stringify(a)}</span>
                      {a.rationale && <p className="text-xs mt-0.5">{a.rationale}</p>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {Object.entries(content).map(([key, value]) => (
        <div key={key}>
          <span className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, " $1").trim()}: </span>
          {Array.isArray(value) ? (
            <ul className="list-disc list-inside text-sm text-muted-foreground mt-1">
              {value.map((item, i) => (
                <li key={i}>{typeof item === "object" ? JSON.stringify(item) : String(item)}</li>
              ))}
            </ul>
          ) : (
            <span className="text-sm text-muted-foreground">{String(value)}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function AgentTrace({ outputs }: AgentTraceProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<Record<string, "formatted" | "json">>({});

  if (outputs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <FileText className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold text-muted-foreground">No Analysis Results</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Run an analysis to see agent outputs here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {outputs.map((output) => {
        const meta = AGENT_META[output.agentType] ?? {
          label: output.agentType,
          description: "",
        };
        const isExpanded = expanded[output.agentType] ?? false;
        const mode = viewMode[output.agentType] ?? "formatted";

        return (
          <Card key={output.agentType}>
            <CardHeader
              className="cursor-pointer flex flex-row items-center justify-between py-4 px-6"
              onClick={() => setExpanded((prev) => ({ ...prev, [output.agentType]: !prev[output.agentType] }))}
            >
              <div className="flex items-center gap-2">
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
                <div>
                  <span className="font-semibold text-sm">{meta.label}</span>
                  <p className="text-xs text-muted-foreground">{meta.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={output.status === "completed" ? "default" : "secondary"}>
                  {output.status}
                </Badge>
                {output.tokensInput != null && output.tokensOutput != null && (
                  <span className="text-xs text-muted-foreground">
                    {output.tokensInput.toLocaleString()} in · {output.tokensOutput.toLocaleString()} out · {formatCost(calculateCost("claude-sonnet-4-20250514", output.tokensInput, output.tokensOutput))}
                  </span>
                )}
              </div>
            </CardHeader>
            {isExpanded && (
              <CardContent className="px-6 pb-4 pt-0">
                <div className="flex gap-2 mb-4">
                  <Button
                    variant={mode === "formatted" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode((prev) => ({ ...prev, [output.agentType]: "formatted" }))}
                  >
                    <Eye className="h-3.5 w-3.5 mr-1" />
                    Formatted View
                  </Button>
                  <Button
                    variant={mode === "json" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode((prev) => ({ ...prev, [output.agentType]: "json" }))}
                  >
                    <Code className="h-3.5 w-3.5 mr-1" />
                    Raw JSON
                  </Button>
                </div>

                {mode === "formatted" ? (
                  <FormattedContent agentType={output.agentType} content={output.content} />
                ) : (
                  <pre className="text-xs bg-muted p-4 rounded-lg overflow-x-auto max-h-96">
                    {JSON.stringify(output.content, null, 2)}
                  </pre>
                )}

                {output.error && (
                  <p className="text-sm text-red-600 mt-2">{output.error}</p>
                )}
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}
