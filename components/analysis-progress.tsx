"use client";

import { cn } from "@/lib/utils";
import { Loader2, CheckCircle2, XCircle, Circle } from "lucide-react";

interface AgentProgress {
  agentType: string;
  status: string;
  label: string;
}

interface AnalysisProgressProps {
  agents: AgentProgress[];
}

const AGENT_ORDER = ["framing", "options", "tradeoff", "risk", "devilsAdvocate", "memo"];

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "running":
      return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
    case "completed":
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case "error":
      return <XCircle className="h-4 w-4 text-red-500" />;
    default:
      return <Circle className="h-4 w-4 text-muted-foreground" />;
  }
}

function StatusBadge({ status }: { status: string }) {
  const color =
    status === "running"
      ? "bg-blue-100 text-blue-700"
      : status === "completed"
      ? "bg-green-100 text-green-700"
      : status === "error"
      ? "bg-red-100 text-red-700"
      : "bg-muted text-muted-foreground";

  return (
    <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", color)}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function AnalysisProgress({ agents }: AnalysisProgressProps) {
  const agentMap = new Map(agents.map((a) => [a.agentType, a]));

  return (
    <div className="space-y-3">
      {AGENT_ORDER.map((type) => {
        const agent = agentMap.get(type);
        const status = agent?.status ?? "pending";
        const label = agent?.label ?? type;
        const isActive = status !== "pending";

        return (
          <div
            key={type}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors",
              status === "running" && "border-blue-200 bg-blue-50/50",
              status === "completed" && "border-green-200 bg-green-50/50",
              status === "error" && "border-red-200 bg-red-50/50",
              status === "pending" && "border-muted bg-muted/30"
            )}
          >
            <StatusIcon status={status} />
            <span
              className={cn(
                "flex-1 text-sm font-medium",
                !isActive && "text-muted-foreground"
              )}
            >
              {label}
            </span>
            <StatusBadge status={status} />
          </div>
        );
      })}
    </div>
  );
}
