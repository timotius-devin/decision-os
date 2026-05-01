"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { outcomeFormSchema, type OutcomeFormValues } from "@/lib/schemas/outcome";

interface OutcomeFormProps {
  decisionId: string;
  defaultValues?: Partial<OutcomeFormValues>;
}

export function OutcomeForm({ decisionId, defaultValues }: OutcomeFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OutcomeFormValues>({
    resolver: zodResolver(outcomeFormSchema) as any,
    defaultValues: {
      finalDecision: "",
      expectedOutcome: "",
      reviewDate: "",
      actualOutcome: "",
      lessonLearned: "",
      outcomeRating: "good",
      ...defaultValues,
    },
  });

  async function onSubmit(data: OutcomeFormValues) {
    const res = await fetch(`/api/decisions/${decisionId}/outcome`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Outcome Tracking</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="finalDecision">Final Decision</Label>
            <Textarea id="finalDecision" rows={2} {...register("finalDecision")} />
            {errors.finalDecision && (
              <p className="text-sm text-red-600">{errors.finalDecision.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="expectedOutcome">Expected Outcome</Label>
            <Textarea id="expectedOutcome" rows={2} {...register("expectedOutcome")} />
            {errors.expectedOutcome && (
              <p className="text-sm text-red-600">{errors.expectedOutcome.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reviewDate">Review Date</Label>
            <Input id="reviewDate" type="date" {...register("reviewDate")} />
            {errors.reviewDate && (
              <p className="text-sm text-red-600">{errors.reviewDate.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="actualOutcome">Actual Outcome</Label>
            <Textarea id="actualOutcome" rows={2} {...register("actualOutcome")} />
            {errors.actualOutcome && (
              <p className="text-sm text-red-600">{errors.actualOutcome.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lessonLearned">Lesson Learned</Label>
            <Textarea id="lessonLearned" rows={2} {...register("lessonLearned")} />
            {errors.lessonLearned && (
              <p className="text-sm text-red-600">{errors.lessonLearned.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="outcomeRating">Outcome Rating</Label>
            <Select id="outcomeRating" {...register("outcomeRating")}>
              <option value="good">Good</option>
              <option value="mixed">Mixed</option>
              <option value="poor">Poor</option>
            </Select>
            {errors.outcomeRating && (
              <p className="text-sm text-red-600">{errors.outcomeRating.message}</p>
            )}
          </div>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Outcome"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
