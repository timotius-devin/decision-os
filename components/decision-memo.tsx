"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfidenceBadge } from "@/components/confidence-badge";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

type MemoField = string | { [key: string]: unknown };

interface DecisionMemoProps {
  memo: {
    executiveSummary: string;
    recommendation: string | MemoField;
    optionsConsidered: MemoField[];
    evaluationCriteria: MemoField[];
    tradeoffTable: string | Array<{ [key: string]: unknown }>;
    risksAndMitigations: MemoField[];
    keyAssumptions: string[];
    whatWouldChangeDecision: MemoField[];
    confidenceScore: number;
    nextActions: MemoField[];
  };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </div>
  );
}

function getString(obj: unknown, ...keys: string[]): string | undefined {
  if (typeof obj !== "object" || obj === null) return undefined;
  for (const key of keys) {
    const val = (obj as Record<string, unknown>)[key];
    if (typeof val === "string") return val;
  }
  return undefined;
}

function getNumber(obj: unknown, ...keys: string[]): number | undefined {
  if (typeof obj !== "object" || obj === null) return undefined;
  for (const key of keys) {
    const val = (obj as Record<string, unknown>)[key];
    if (typeof val === "number") return val;
  }
  return undefined;
}

function extractLabel(item: MemoField): string {
  if (typeof item === "string") return item;
  return (
    getString(item, "name", "criterion", "action", "risk", "option", "title") ??
    JSON.stringify(item)
  );
}

function extractDescription(item: MemoField): string | null {
  if (typeof item === "string") return null;
  return (
    getString(item, "description", "rationale", "reason", "explanation", "verdict") ??
    getString(item, "mitigation") ??
    null
  );
}

function LikelihoodBadge({ value }: { value?: string }) {
  if (!value) return null;
  const color =
    value.toLowerCase() === "high"
      ? "bg-red-100 text-red-700 border-red-300"
      : value.toLowerCase() === "medium"
      ? "bg-yellow-100 text-yellow-700 border-yellow-300"
      : "bg-green-100 text-green-700 border-green-300";
  return <Badge className={cn("border text-xs", color)}>{value}</Badge>;
}

function EvaluationCriteriaTable({ items }: { items: MemoField[] }) {
  const safeItems = Array.isArray(items) ? items : [];
  const objects = safeItems.filter((i) => typeof i === "object") as Array<{ [key: string]: unknown }>;
  if (objects.length === 0) {
    return (
      <ul className="list-disc list-inside text-muted-foreground">
        {safeItems.map((c, i) => (
          <li key={i}>{extractLabel(c)}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="space-y-2">
      {objects.map((obj, i) => (
        <div key={i} className="p-3 rounded-lg border bg-muted/30">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">
              {getString(obj, "criterion", "name", "title")}
            </span>
            {getString(obj, "weight") && (
              <Badge variant="outline" className="text-xs">
                {getString(obj, "weight")}
              </Badge>
            )}
          </div>
          {getString(obj, "rationale", "description") && (
            <p className="text-xs text-muted-foreground mt-1">
              {getString(obj, "rationale", "description")}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function TradeoffComparisonTable({ items }: { items: Array<{ [key: string]: unknown }> }) {
  const headers = Object.keys(items[0] ?? {}).filter(
    (k) => !["option", "weightedScore", "totalScore", "total", "verdict"].includes(k)
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-2 px-3 font-semibold">Option</th>
            {getNumber(items[0], "weightedScore") !== undefined && (
              <th className="text-center py-2 px-3 font-semibold">Score</th>
            )}
            {headers.map((h) => (
              <th key={h} className="text-center py-2 px-3 font-semibold capitalize">
                {h.replace(/([A-Z])/g, " $1").trim()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((row, i) => (
            <tr key={i} className="border-b last:border-0">
              <td className="py-2 px-3 font-medium">{extractLabel(row)}</td>
              {getNumber(row, "weightedScore") !== undefined && (
                <td className="text-center py-2 px-3">
                  <span className="inline-block px-2 py-0.5 rounded bg-primary/10 font-semibold">
                    {getNumber(row, "weightedScore")}
                  </span>
                </td>
              )}
              {headers.map((h) => (
                <td key={h} className="text-center py-2 px-3 text-muted-foreground">
                  {typeof row[h] === "number" ? row[h] : String(row[h] ?? "-")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {items.some((r) => getString(r, "verdict")) && (
        <div className="mt-3 space-y-2">
          {items
            .filter((r) => getString(r, "verdict"))
            .map((r, i) => (
              <p key={i} className="text-xs text-muted-foreground">
                <span className="font-semibold">{extractLabel(r)}:</span>{" "}
                {getString(r, "verdict")}
              </p>
            ))}
        </div>
      )}
    </div>
  );
}

function RiskCards({ items }: { items: MemoField[] }) {
  const safeItems = Array.isArray(items) ? items : [];
  const objects = safeItems.filter((i) => typeof i === "object") as Array<{ [key: string]: unknown }>;
  if (objects.length === 0) {
    return (
      <ul className="list-disc list-inside text-muted-foreground">
        {safeItems.map((r, i) => (
          <li key={i}>{extractLabel(r)}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="space-y-3">
      {objects.map((obj, i) => (
        <div key={i} className="p-3 rounded-lg border bg-muted/30">
          <p className="text-sm font-medium">{getString(obj, "risk")}</p>
          <div className="flex items-center gap-2 mt-1">
            <LikelihoodBadge value={getString(obj, "likelihood")} />
            <LikelihoodBadge value={getString(obj, "impact")} />
          </div>
          {getString(obj, "mitigation") && (
            <p className="text-xs text-muted-foreground mt-2">
              <span className="font-medium">Mitigation:</span> {getString(obj, "mitigation")}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function ActionList({ items }: { items: MemoField[] }) {
  const safeItems = Array.isArray(items) ? items : [];
  const objects = safeItems.filter((i) => typeof i === "object") as Array<{ [key: string]: unknown }>;
  if (objects.length === 0) {
    return (
      <ul className="list-disc list-inside text-muted-foreground">
        {safeItems.map((a, i) => (
          <li key={i}>{extractLabel(a)}</li>
        ))}
      </ul>
    );
  }

  const sorted = [...objects].sort(
    (a, b) => (getNumber(a, "priority") ?? 99) - (getNumber(b, "priority") ?? 99)
  );

  return (
    <div className="space-y-3">
      {sorted.map((obj, i) => (
        <div key={i} className="flex gap-3 p-3 rounded-lg border bg-muted/30">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
            {getNumber(obj, "priority") ?? i + 1}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">{getString(obj, "action")}</p>
            {getString(obj, "rationale") && (
              <p className="text-xs text-muted-foreground mt-1">{getString(obj, "rationale")}</p>
            )}
            {getString(obj, "timeframe") && (
              <Badge variant="outline" className="text-xs mt-2">
                {getString(obj, "timeframe")}
              </Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function DecisionMemo({ memo }: DecisionMemoProps) {
  function handleExport() {
    const md = `# Decision Memo

## Executive Summary
${memo.executiveSummary}

## Recommendation
${typeof memo.recommendation === "string" ? memo.recommendation : extractLabel(memo.recommendation)}

## Options Considered
${Array.isArray(memo.optionsConsidered) ? memo.optionsConsidered.map((o) => `- ${extractLabel(o)}`).join("\n") : ""}

## Evaluation Criteria
${Array.isArray(memo.evaluationCriteria) ? memo.evaluationCriteria.map((c) => `- ${extractLabel(c)}`).join("\n") : ""}

## Risks & Mitigations
${Array.isArray(memo.risksAndMitigations) ? memo.risksAndMitigations.map((r) => `- ${extractLabel(r)}`).join("\n") : ""}

## Key Assumptions
${Array.isArray(memo.keyAssumptions) ? memo.keyAssumptions.map((a) => `- ${a}`).join("\n") : ""}

## What Would Change the Decision
${Array.isArray(memo.whatWouldChangeDecision) ? memo.whatWouldChangeDecision.map((w) => `- ${typeof w === "string" ? w : extractLabel(w)}`).join("\n") : ""}

## Confidence Score
${memo.confidenceScore}%

## Next Actions
${Array.isArray(memo.nextActions) ? memo.nextActions.map((a) => `- [ ] ${extractLabel(a)}`).join("\n") : ""}
`;

    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "decision-memo.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">Decision Memo</h2>
          <ConfidenceBadge score={memo.confidenceScore} size="md" />
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export as Markdown
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6 prose prose-sm max-w-none">
          <Section title="Executive Summary">
            <p className="text-muted-foreground">{memo.executiveSummary}</p>
          </Section>

          <hr className="my-6" />

          <Section title="Recommendation">
            <p className="text-muted-foreground">
              {typeof memo.recommendation === "string"
                ? memo.recommendation
                : extractLabel(memo.recommendation)}
            </p>
          </Section>

          <hr className="my-6" />

          <Section title="Options Considered">
            <ul className="list-disc list-inside text-muted-foreground">
              {Array.isArray(memo.optionsConsidered) && memo.optionsConsidered.map((o, i) => (
                <li key={i}>
                  {extractLabel(o)}
                  {extractDescription(o) && (
                    <span className="text-xs block mt-0.5">{extractDescription(o)}</span>
                  )}
                </li>
              ))}
            </ul>
          </Section>

          <hr className="my-6" />

          <Section title="Evaluation Criteria">
            <EvaluationCriteriaTable items={memo.evaluationCriteria} />
          </Section>

          <hr className="my-6" />

          {Array.isArray(memo.tradeoffTable) && memo.tradeoffTable.length > 0 ? (
            <>
              <Section title="Trade-off Table">
                <TradeoffComparisonTable items={memo.tradeoffTable} />
              </Section>
              <hr className="my-6" />
            </>
          ) : (
            <>
              <Section title="Trade-off Table">
                <p className="text-muted-foreground">
                  {typeof memo.tradeoffTable === "string" ? memo.tradeoffTable : "No trade-off data available"}
                </p>
              </Section>
              <hr className="my-6" />
            </>
          )}

          <Section title="Risks & Mitigations">
            <RiskCards items={memo.risksAndMitigations} />
          </Section>

          <hr className="my-6" />

          <Section title="Key Assumptions">
            <ul className="list-disc list-inside text-muted-foreground">
              {Array.isArray(memo.keyAssumptions) && memo.keyAssumptions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </Section>

          <hr className="my-6" />

          <Section title="What Would Change the Decision">
            <ul className="list-disc list-inside text-muted-foreground">
              {Array.isArray(memo.whatWouldChangeDecision) && memo.whatWouldChangeDecision.map((w, i) => (
                <li key={i}>
                  {typeof w === "string" ? w : extractLabel(w)}
                  {typeof w !== "string" && extractDescription(w) && (
                    <span className="text-xs block mt-0.5">{extractDescription(w)}</span>
                  )}
                </li>
              ))}
            </ul>
          </Section>

          <hr className="my-6" />

          <Section title="Next Actions">
            <ActionList items={memo.nextActions} />
          </Section>
        </CardContent>
      </Card>
    </div>
  );
}
