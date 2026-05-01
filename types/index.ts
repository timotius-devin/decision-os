export type DecisionStatus = "draft" | "analysed" | "decided" | "reviewed";
export type OutcomeRating = "good" | "mixed" | "poor";
export type AgentType =
  | "framing"
  | "options"
  | "tradeoff"
  | "risk"
  | "devilsAdvocate"
  | "memo";

export interface DecisionInput {
  title: string;
  background: string;
  goal: string;
  constraints: string;
  options: string[];
  stakeholders: string[];
  timeHorizon: string;
  riskTolerance: string;
  currentLeaning: string;
  deadline?: string;
}

export interface AgentOutput {
  id: string;
  decisionId: string;
  agentType: AgentType;
  content: unknown;
  status: string;
  error?: string | null;
  createdAt: Date;
}
