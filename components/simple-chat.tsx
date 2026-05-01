"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ConfidenceBadge } from "@/components/confidence-badge";
import { MessageBubble } from "@/components/message-bubble";
import { Send, Bot, Sparkles, Loader2 } from "lucide-react";
import { cn, extractDisplayContent } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
}

async function readSseStream(
  body: ReadableStream<Uint8Array>,
  onType?: (type: "question" | "result") => void,
  onChunk?: (text: string) => void,
  onDecisionId?: (id: string) => void,
  onResult?: (result: { recommendation: string; reasoning: string; confidenceScore: number }) => void,
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullContent = "";
  let lastEvent = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("event: ")) {
        lastEvent = line.slice(7).trim();
        continue;
      }
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        if (lastEvent === "type") {
          lastEvent = "";
          const type: "question" | "result" = JSON.parse(data);
          onType?.(type);
        } else {
          try {
            const parsed = JSON.parse(data);
            if (typeof parsed === "string") {
              fullContent += parsed;
              onChunk?.(fullContent);
            } else if (parsed.decisionId) {
              onDecisionId?.(parsed.decisionId);
              try {
                const parsedContent = JSON.parse(parsed.fullContent);
                if (parsedContent.type === "result") {
                  onResult?.({
                    recommendation: parsedContent.recommendation,
                    reasoning: parsedContent.reasoning,
                    confidenceScore: parsedContent.confidenceScore,
                  });
                }
              } catch (err) {
                console.warn("Failed to parse result from SSE done event", err);
              }
            }
          } catch (err) {
            console.warn("Failed to parse SSE data chunk", err);
          }
        }
      }
    }
  }

  return fullContent;
}

export function SimpleChat() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [decisionId, setDecisionId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    recommendation: string;
    reasoning: string;
    confidenceScore: number;
  } | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    setStreamingText("");
    setResult(null);

    const userMessage: Message = { role: "user", content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/qa/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decisionId,
          question: messages.length === 0 ? text : messages[0].content,
          conversation: updatedMessages,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `Error: ${typeof err.error === "string" ? err.error : "Something went wrong"}` },
        ]);
        setIsLoading(false);
        return;
      }

      if (!response.body) {
        throw new Error("Response body is empty");
      }

      const fullContent = await readSseStream(
        response.body,
        (type) => {},
        (text) => setStreamingText(text),
        (id) => setDecisionId(id),
        (r) => setResult(r),
      );

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: fullContent },
      ]);
      setStreamingText("");
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
      console.warn("Chat error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, decisionId]);

  return (
    <div className="flex flex-col h-[600px] max-w-2xl mx-auto">
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
            <Bot className="h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-semibold">Ask me anything!</h3>
            <p className="text-sm text-muted-foreground max-w-md">
              What decision do you need help with? Just type it in naturally.
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble key={i} role={msg.role} content={extractDisplayContent(msg.content)} />
        ))}

        {/* Streaming message */}
        {streamingText && (
          <div className="flex gap-3 justify-start">
            <div className="flex gap-3 max-w-[80%]">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-lg px-4 py-2 text-sm bg-muted">
                {extractDisplayContent(streamingText)}
                <span className="inline-block w-1 h-4 bg-foreground/50 ml-0.5 animate-pulse" />
              </div>
            </div>
          </div>
        )}

        {/* Result card */}
        {result && (
          <Card className="border-green-200 bg-green-50/50">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-lg">Recommendation</h3>
              </div>
              <p className="text-lg font-medium">{result.recommendation}</p>
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">Reasoning</h4>
                <p className="text-sm">{result.reasoning}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Confidence:</span>
                <ConfidenceBadge score={result.confidenceScore} size="sm" />
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => router.push(`/decisions/${decisionId}`)}
                >
                  View Details
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setMessages([]);
                    setResult(null);
                    setDecisionId(null);
                    setStreamingText("");
                    inputRef.current?.focus();
                  }}
                >
                  Ask Another
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading && !streamingText && (
          <div className="flex gap-3 justify-start">
            <div className="flex gap-3 max-w-[80%]">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-lg px-4 py-3 text-sm bg-muted flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Thinking...
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      <div className="border-t p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button type="submit" disabled={isLoading || !input.trim()} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
