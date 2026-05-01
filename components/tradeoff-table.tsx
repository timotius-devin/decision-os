"use client";

import { cn } from "@/lib/utils";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

type Criterion = string | { name: string; description?: string };

interface TradeoffTableProps {
  criteria: Criterion[];
  scores: Array<{
    option: string;
    criterionScores?: Record<string, number>;
    scores?: Record<string, number>;
    totalScore?: number;
    total?: number;
  }>;
}

function scoreColor(score: number): string {
  switch (score) {
    case 1: return "bg-red-100 text-red-800";
    case 2: return "bg-orange-100 text-orange-800";
    case 3: return "bg-yellow-100 text-yellow-800";
    case 4: return "bg-lime-100 text-lime-800";
    case 5: return "bg-green-100 text-green-800";
    default: return "";
  }
}

function criterionName(c: Criterion): string {
  return typeof c === "string" ? c : c.name;
}

export function TradeoffTable({ criteria, scores }: TradeoffTableProps) {
  const maxTotal = Math.max(...scores.map((s) => s.totalScore ?? s.total ?? 0), 1);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="font-semibold">Option</TableHead>
          {criteria.map((c) => (
            <TableHead key={criterionName(c)} className="text-center">
              <div>
                {criterionName(c)}
                {typeof c === "object" && c.description && (
                  <div className="text-xs text-muted-foreground font-normal mt-0.5">{c.description}</div>
                )}
              </div>
            </TableHead>
          ))}
          <TableHead className="text-center font-semibold">Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {scores.map((row) => (
          <TableRow key={row.option}>
            <TableCell className="font-bold">{row.option}</TableCell>
            {criteria.map((c) => {
              const name = criterionName(c);
              const score = row.criterionScores?.[name] ?? row.scores?.[name] ?? 0;
              return (
                <TableCell key={name} className="text-center">
                  <span className={cn("inline-block px-2 py-1 rounded font-medium", scoreColor(score))}>
                    {score}
                  </span>
                </TableCell>
              );
            })}
            <TableCell className="text-center">
              <div className="flex items-center gap-2 justify-end">
                <span className="font-bold text-sm">{row.totalScore ?? row.total ?? 0}</span>
                <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${((row.totalScore ?? row.total ?? 0) / maxTotal) * 100}%` }}
                  />
                </div>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
