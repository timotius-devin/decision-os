"use client";

import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
}

export function MessageBubble({ role, content }: MessageBubbleProps) {
  return (
    <div className={cn("flex gap-3", role === "user" ? "justify-end" : "justify-start")}>
      <div className={cn("flex gap-3 max-w-[80%]", role === "user" && "flex-row-reverse")}>
        <div
          className={cn(
            "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
            role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
          )}
        >
          {role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
        </div>
        <div
          className={cn(
            "rounded-lg px-4 py-2 text-sm whitespace-pre-wrap",
            role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
          )}
        >
          {content}
        </div>
      </div>
    </div>
  );
}
