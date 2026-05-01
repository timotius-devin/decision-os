"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfidenceBadge } from "@/components/confidence-badge";
import { MessageBubble } from "@/components/message-bubble";
import { extractDisplayContent } from "@/lib/utils";
import { Sparkles } from "lucide-react";

interface SimpleDecisionViewProps {
  conversation: string;
  status: string;
  finalDecision?: string | null;
  confidenceScore?: number | null;
}

export function SimpleDecisionView({
  conversation,
  status,
  finalDecision,
  confidenceScore,
}: SimpleDecisionViewProps) {
  let messages: { role: string; content: string }[] = [];
  try {
    messages = JSON.parse(conversation);
  } catch (err) {
    console.warn("Failed to parse conversation", err);
    messages = [];
  }

  let result: { recommendation?: string; reasoning?: string; confidenceScore?: number } | null = null;
  if (status === "analysed") {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") {
        try {
          const parsed = JSON.parse(messages[i].content);
          if (parsed.type === "result") {
            result = {
              recommendation: parsed.recommendation,
              reasoning: parsed.reasoning,
              confidenceScore: parsed.confidenceScore,
            };
            break;
          }
        } catch (err) {
          console.warn("Failed to parse result from conversation", err);
        }
      }
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <Badge variant="outline" className="border-orange-200 bg-orange-50 text-orange-700">
          Simple
        </Badge>
        <Badge variant={status === "analysed" ? "default" : "secondary"}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
        {confidenceScore != null && <ConfidenceBadge score={confidenceScore} size="sm" />}
      </div>

      <div className="space-y-4">
        {messages.map((msg, i) => (
          <MessageBubble key={i} role={msg.role as "user" | "assistant"} content={extractDisplayContent(msg.content)} />
        ))}
      </div>

      {result && (
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-green-600" />
              <h3 className="font-semibold text-lg">Recommendation</h3>
            </div>
            <p className="text-lg font-medium">{result.recommendation}</p>
            {result.reasoning && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Reasoning</h4>
                <p className="text-sm">{result.reasoning}</p>
              </div>
            )}
            {result.confidenceScore != null && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Confidence:</span>
                <ConfidenceBadge score={result.confidenceScore} size="sm" />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
