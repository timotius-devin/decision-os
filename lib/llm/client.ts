import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === "your_api_key_here") {
      throw new Error(
        "ANTHROPIC_API_KEY is not configured. Copy .env.example to .env and add your key."
      );
    }
    client = new Anthropic({ apiKey });
  }
  return client;
}

export interface LLMResponse {
  content: string;
  usage: { inputTokens: number; outputTokens: number };
}

export async function callAnthropic(
  systemPrompt: string,
  userPrompt: string
): Promise<LLMResponse> {
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";
  const c = getClient();

  const response = await c.messages.create({
    model,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const content = response.content[0];
  if (content.type === "text") {
    return {
      content: content.text,
      usage: {
        inputTokens: response.usage?.input_tokens ?? 0,
        outputTokens: response.usage?.output_tokens ?? 0,
      },
    };
  }
  throw new Error("Unexpected response type from Anthropic");
}

export function isLLMConfigured(): boolean {
  const key = process.env.ANTHROPIC_API_KEY;
  return !!key && key !== "your_api_key_here";
}
