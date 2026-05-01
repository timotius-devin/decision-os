import { z } from "zod";

export const decisionFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  background: z.string().min(1, "Background is required"),
  goal: z.string().min(1, "Goal is required"),
  constraints: z.string().min(1, "Constraints are required"),
  options: z.string().min(1, "At least one option is required"),
  stakeholders: z.string().optional().default(""),
  timeHorizon: z.string().min(1, "Time horizon is required"),
  riskTolerance: z.enum(["low", "medium", "high"]),
  currentLeaning: z.string().min(1, "Current leaning is required"),
  deadline: z.string().optional().default(""),
});

export type DecisionFormValues = z.infer<typeof decisionFormSchema>;
