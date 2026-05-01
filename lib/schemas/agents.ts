import { z } from "zod";

export const framingSchema = z.object({
  clarifiedProblem: z.string(),
  rewrittenDecision: z.string(),
  missingContext: z.array(z.string()),
  keyAssumptions: z.array(z.string()),
});

export const optionsSchema = z.object({
  options: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      whenItMakesSense: z.string(),
    })
  ),
});

export const tradeoffSchema = z.object({
  criteria: z.array(z.union([z.string(), z.object({}).passthrough()])),
  scores: z.array(
    z.object({
      option: z.string(),
      criterionScores: z.record(z.number().min(1).max(5)),
      totalScore: z.number(),
    })
  ),
  keyTradeoffs: z.array(z.union([z.string(), z.object({}).passthrough()])),
  strongestOption: z.union([z.string(), z.object({}).passthrough()]),
});

export const riskSchema = z.object({
  risks: z.array(
    z.object({
      option: z.string(),
      risk: z.string(),
      likelihood: z.enum(["low", "medium", "high"]),
      impact: z.enum(["low", "medium", "high"]),
      mitigation: z.string(),
    })
  ),
});

export const devilsAdvocateSchema = z.object({
  challengedLeaning: z.string(),
  weakAssumptions: z.array(z.string()),
  biases: z.array(
    z.object({
      bias: z.string(),
      description: z.string(),
    })
  ),
  whatCouldMakePreferredWrong: z.string(),
});

export const memoSchema = z.object({
  executiveSummary: z.string(),
  recommendation: z.union([z.string(), z.object({}).passthrough()]),
  optionsConsidered: z.array(z.union([z.string(), z.object({}).passthrough()])),
  evaluationCriteria: z.array(z.union([z.string(), z.object({}).passthrough()])),
  tradeoffTable: z.union([
    z.string(),
    z.array(z.object({
      option: z.string(),
      criterionScores: z.record(z.number()).optional(),
      scores: z.record(z.number()).optional(),
      totalScore: z.number().optional(),
      total: z.number().optional(),
    }).passthrough()),
  ]),
  risksAndMitigations: z.array(z.union([z.string(), z.object({}).passthrough()])),
  keyAssumptions: z.array(z.string()),
  whatWouldChangeDecision: z.array(z.union([z.string(), z.object({}).passthrough()])),
  confidenceScore: z.number().min(0).max(100),
  nextActions: z.array(z.union([z.string(), z.object({}).passthrough()])),
});
