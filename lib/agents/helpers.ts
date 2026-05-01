import { ZodSchema } from "zod";
import { callAnthropic, type LLMResponse } from "@/lib/llm/client";

export interface AgentResult<T> {
  data: T;
  usage: { inputTokens: number; outputTokens: number };
}

export async function parseAndValidate<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: ZodSchema<T>
): Promise<AgentResult<T>> {
  const response = await callAnthropic(systemPrompt, userPrompt);
  const parsed = tryParseJSON(response.content);
  const result = schema.safeParse(parsed);

  if (result.success) {
    return { data: result.data, usage: response.usage };
  }

  const repairPrompt = `${
    userPrompt +
    '\n\nYour previous response was not valid JSON. Return ONLY valid JSON matching the required schema. Fix this:\n' +
    response.content
  }`;
  const response2 = await callAnthropic(systemPrompt, repairPrompt);
  const parsed2 = tryParseJSON(response2.content);
  const result2 = schema.safeParse(parsed2);

  if (result2.success) {
    return {
      data: result2.data,
      usage: {
        inputTokens: response.usage.inputTokens + response2.usage.inputTokens,
        outputTokens: response.usage.outputTokens + response2.usage.outputTokens,
      },
    };
  }
  throw new Error(`Agent output validation failed: ${result2.error.message}`);
}

function tryParseJSON(text: string): unknown {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try { return JSON.parse(jsonMatch[0]); } catch { /* fall through */ }
  }
  try { return JSON.parse(text); } catch { return text; }
}
