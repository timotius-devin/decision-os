import Link from "next/link";
import { db } from "@/lib/db";
import { DecisionCard } from "@/components/decision-card";
import { ResetButton } from "@/components/reset-button";
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeft, ClipboardList } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const decisions = await db.decision.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      mode: true,
      status: true,
      deadline: true,
      confidenceScore: true,
      createdAt: true,
    },
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <Link href="/">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Home
        </Button>
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2">
          <ResetButton />
          <Link href="/decisions/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Decision
            </Button>
          </Link>
        </div>
      </div>

      {decisions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
          <ClipboardList className="h-16 w-16 text-muted-foreground mx-auto" />
          <h2 className="text-xl font-semibold">No decisions yet</h2>
          <p className="text-muted-foreground">Create your first decision to analyse it with AI</p>
          <Link href="/decisions/new">
            <Button>Create Decision</Button>
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-4">
          {decisions.map((decision) => (
            <DecisionCard
              key={decision.id}
              id={decision.id}
              title={decision.title}
              mode={decision.mode}
              status={decision.status}
              deadline={decision.deadline}
              confidenceScore={decision.confidenceScore}
              createdAt={decision.createdAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}
