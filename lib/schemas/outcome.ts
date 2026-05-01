import { z } from "zod";

export const outcomeFormSchema = z.object({
  finalDecision: z.string().min(1, "Final decision is required"),
  expectedOutcome: z.string().min(1, "Expected outcome is required"),
  reviewDate: z.string().optional().default(""),
  actualOutcome: z.string().optional().default(""),
  lessonLearned: z.string().optional().default(""),
  outcomeRating: z.enum(["good", "mixed", "poor"]),
});

export type OutcomeFormValues = z.infer<typeof outcomeFormSchema>;
