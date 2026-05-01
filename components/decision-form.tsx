"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { decisionFormSchema, type DecisionFormValues } from "@/lib/schemas/decision";

export function DecisionForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DecisionFormValues>({
    resolver: zodResolver(decisionFormSchema) as any,
    defaultValues: {
      title: "",
      background: "",
      goal: "",
      constraints: "",
      options: "",
      stakeholders: "",
      timeHorizon: "",
      riskTolerance: "medium",
      currentLeaning: "",
      deadline: "",
    },
  });

  async function onSubmit(data: DecisionFormValues) {
    const res = await fetch("/api/decisions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      const decision = await res.json();
      router.push(`/decisions/${decision.id}`);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">New Decision</h1>
        <Link href="/dashboard">
          <Button variant="link">Back to Dashboard</Button>
        </Link>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" placeholder="What decision are you making?" {...register("title")} />
          {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="background">Background</Label>
          <Textarea id="background" rows={4} placeholder="What is the context?" {...register("background")} />
          {errors.background && <p className="text-sm text-red-600">{errors.background.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="goal">Goal</Label>
          <Textarea id="goal" rows={3} placeholder="What are you trying to achieve?" {...register("goal")} />
          {errors.goal && <p className="text-sm text-red-600">{errors.goal.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="constraints">Constraints</Label>
          <Textarea id="constraints" rows={3} placeholder="What constraints or requirements exist?" {...register("constraints")} />
          {errors.constraints && <p className="text-sm text-red-600">{errors.constraints.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="options">Options (one per line)</Label>
          <Textarea id="options" rows={4} placeholder="Option A&#10;Option B&#10;Option C" {...register("options")} />
          {errors.options && <p className="text-sm text-red-600">{errors.options.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="stakeholders">Stakeholders (one per line, optional)</Label>
          <Textarea id="stakeholders" rows={3} placeholder="Stakeholder 1&#10;Stakeholder 2" {...register("stakeholders")} />
          {errors.stakeholders && <p className="text-sm text-red-600">{errors.stakeholders.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="timeHorizon">Time Horizon</Label>
          <Input id="timeHorizon" placeholder="e.g. 3 months, 1 year" {...register("timeHorizon")} />
          {errors.timeHorizon && <p className="text-sm text-red-600">{errors.timeHorizon.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="riskTolerance">Risk Tolerance</Label>
          <Select id="riskTolerance" {...register("riskTolerance")}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
          {errors.riskTolerance && <p className="text-sm text-red-600">{errors.riskTolerance.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="currentLeaning">Current Leaning</Label>
          <Input id="currentLeaning" placeholder="Which option are you leaning towards?" {...register("currentLeaning")} />
          {errors.currentLeaning && <p className="text-sm text-red-600">{errors.currentLeaning.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="deadline">Deadline (optional)</Label>
          <Input id="deadline" type="date" {...register("deadline")} />
          {errors.deadline && <p className="text-sm text-red-600">{errors.deadline.message}</p>}
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create Decision"}
        </Button>
      </form>
    </div>
  );
}
