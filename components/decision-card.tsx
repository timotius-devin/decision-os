"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfidenceBadge } from "@/components/confidence-badge";

interface DecisionCardProps {
  id: string;
  title: string;
  mode?: string;
  status: string;
  deadline?: string | null;
  confidenceScore?: number | null;
  createdAt: Date;
}

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700 border-gray-300",
  analysed: "bg-blue-100 text-blue-700 border-blue-300",
  decided: "bg-green-100 text-green-700 border-green-300",
  reviewed: "bg-purple-100 text-purple-700 border-purple-300",
};

export function DecisionCard({ id, title, mode, status, deadline, confidenceScore, createdAt }: DecisionCardProps) {
  return (
    <Link href={`/decisions/${id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{title}</CardTitle>
            <div className="flex items-center gap-2">
              {mode === "simple" && (
                <Badge variant="outline" className="text-xs border-orange-200 bg-orange-50 text-orange-700">
                  Simple
                </Badge>
              )}
              <Badge className={cn("border", STATUS_COLORS[status] ?? "bg-gray-100 text-gray-700 border-gray-300")}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Created {createdAt.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" })}
          </p>
          {deadline && (
            <p className="text-sm text-muted-foreground">
              Deadline: {new Date(deadline).toLocaleDateString()}
            </p>
          )}
          {confidenceScore != null && (
            <ConfidenceBadge score={confidenceScore} size="sm" />
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
