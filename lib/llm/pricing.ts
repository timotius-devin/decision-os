const PRICING: Record<string, { inputPerM: number; outputPerM: number }> = {
  "claude-sonnet-4-20250514": { inputPerM: 3.00, outputPerM: 15.00 },
  "claude-opus-4-20250514": { inputPerM: 15.00, outputPerM: 75.00 },
  "claude-haiku-3-5-20250219": { inputPerM: 0.25, outputPerM: 1.25 },
};

export function calculateCost(model: string, inputTokens: number, outputTokens: number): number {
  const pricing = PRICING[model] ?? PRICING["claude-sonnet-4-20250514"];
  return (inputTokens / 1_000_000) * pricing.inputPerM + (outputTokens / 1_000_000) * pricing.outputPerM;
}

export function formatCost(usd: number): string {
  if (usd < 0.01) return "<$0.01";
  return `$${usd.toFixed(2)}`;
}
