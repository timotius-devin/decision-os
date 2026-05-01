"use client";

import { cn } from "@/lib/utils";

interface ConfidenceBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

export function ConfidenceBadge({ score, size = "md" }: ConfidenceBadgeProps) {
  const color =
    score >= 70
      ? "bg-green-100 text-green-800 border-green-300"
      : score >= 45
      ? "bg-yellow-100 text-yellow-800 border-yellow-300"
      : "bg-red-100 text-red-800 border-red-300";

  const sizeClass = size === "sm" ? "text-xs px-1.5 py-0.5" : size === "lg" ? "text-base px-3 py-1.5" : "text-sm px-2 py-1";

  return (
    <span className={cn("inline-flex items-center font-medium rounded-full border", color, sizeClass)}>
      {score}% Confidence
    </span>
  );
}
