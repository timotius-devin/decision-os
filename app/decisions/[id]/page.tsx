import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AnalysisTabs } from "@/components/analysis-tabs";
import { SimpleDecisionView } from "@/components/simple-decision-view";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DecisionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const decision = await db.decision.findUnique({
    where: { id },
    include: { agentOutputs: { orderBy: { createdAt: "asc" } } },
  });

  if (!decision) notFound();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <Link href="/dashboard">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Dashboard
        </Button>
      </Link>

      {decision.mode === "simple" ? (
        <SimpleDecisionView
          conversation={decision.conversation || "[]"}
          status={decision.status}
          finalDecision={decision.finalDecision}
          confidenceScore={decision.confidenceScore}
        />
      ) : (
        <AnalysisTabs initialDecision={decision as any} />
      )}
    </div>
  );
}
