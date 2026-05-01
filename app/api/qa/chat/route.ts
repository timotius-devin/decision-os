import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "@/lib/db";
import { QA_SYSTEM_PROMPT } from "@/lib/llm/prompts";
import { qaTurnSchema, qaChatRequestSchema } from "@/lib/schemas/qa";
import { isLLMConfigured } from "@/lib/llm/client";
import type { ConversationMessage } from "@/lib/agents/qa";

export async function POST(req: NextRequest) {
  if (!isLLMConfigured()) {
    return new Response(
      JSON.stringify({
        error:
          "ANTHROPIC_API_KEY is not configured. Copy .env.example to .env and add your key.",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const body = await req.json();
  const parsed = qaChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: parsed.error.issues.map((i) => i.message).join(", ") }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { decisionId: existingId, question, conversation } = parsed.data;

  if (conversation.length > 50) {
    return new Response(
      JSON.stringify({ error: "Conversation is too long" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  let decisionId = existingId;
  if (!decisionId) {
    const decision = await db.decision.create({
      data: {
        mode: "simple",
        title: question,
        background: "",
        goal: "",
        constraints: "",
        options: "[]",
        stakeholders: "[]",
        timeHorizon: "",
        riskTolerance: "medium",
        currentLeaning: "",
      },
    });
    decisionId = decision.id;
  }

  await db.decision.update({
    where: { id: decisionId },
    data: { conversation: JSON.stringify(conversation) },
  });

  const history = conversation
    .map((m: ConversationMessage) =>
      `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`
    )
    .join("\n");

  const userPrompt = `User's question: ${question}\n\nConversation so far:\n${history}\n\nRespond with either a clarifying question or a final recommendation.`;

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "API key not configured" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514";
  const anthropic = new Anthropic({ apiKey });

  const stream = anthropic.messages.stream({
    model,
    max_tokens: 4096,
    system: QA_SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  const encoder = new TextEncoder();
  let fullContent = "";
  let typeSent = false;

  const bodyStream = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            fullContent += event.delta.text;
            if (!typeSent) {
              const typeMatch = fullContent.match(/"type"\s*:\s*"(question|result)"/);
              if (typeMatch) {
                typeSent = true;
                controller.enqueue(
                  encoder.encode(`event: type\ndata: ${JSON.stringify(typeMatch[1])}\n\n`)
                );
              }
            }
            controller.enqueue(
              encoder.encode(`event: chunk\ndata: ${JSON.stringify(event.delta.text)}\n\n`)
            );
          }
        }

        const parsedTurn = qaTurnSchema.safeParse(JSON.parse(fullContent));
        if (!parsedTurn.success) {
          throw new Error("Invalid response from AI");
        }

        const updatedConversation = [
          ...conversation,
          { role: "assistant", content: fullContent },
        ];

        await db.decision.update({
          where: { id: decisionId },
          data: {
            conversation: JSON.stringify(updatedConversation),
            ...(parsedTurn.data.type === "result"
              ? {
                  status: "analysed",
                  finalDecision: parsedTurn.data.recommendation,
                  confidenceScore: parsedTurn.data.confidenceScore,
                }
              : {}),
          },
        });

        controller.enqueue(
          encoder.encode(
            `event: done\ndata: ${JSON.stringify({ decisionId, fullContent })}\n\n`
          )
        );
      } catch (err) {
        console.error("Q&A chat error:", err);
        controller.enqueue(
          encoder.encode(`event: error\ndata: ${JSON.stringify("Analysis failed")}\n\n`)
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(bodyStream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
