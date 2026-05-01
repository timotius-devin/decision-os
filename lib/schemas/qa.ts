import { z } from "zod";

export const qaQuestionSchema = z.object({
  type: z.literal("question"),
  question: z.string(),
});

export const qaResultSchema = z.object({
  type: z.literal("result"),
  recommendation: z.string(),
  reasoning: z.string(),
  confidenceScore: z.number().min(0).max(100),
});

export const qaTurnSchema = z.discriminatedUnion("type", [
  qaQuestionSchema,
  qaResultSchema,
]);

export const qaChatRequestSchema = z.object({
  decisionId: z.string().uuid().nullish(),
  question: z.string().min(1, "question is required"),
  conversation: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ).default([]),
});
