import { parseAndValidate } from "@/lib/agents/helpers";
import { qaTurnSchema } from "@/lib/schemas/qa";
import { QA_SYSTEM_PROMPT } from "@/lib/llm/prompts";

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

export async function runQAAgent(
  question: string,
  conversation: ConversationMessage[]
) {
  const history = conversation
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n");

  const userPrompt = `User's question: ${question}\n\nConversation so far:\n${history}\n\nRespond with either a clarifying question or a final recommendation.`;

  return parseAndValidate(QA_SYSTEM_PROMPT, userPrompt, qaTurnSchema);
}
