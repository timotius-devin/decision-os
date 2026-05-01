import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function extractDisplayContent(content: string): string {
  try {
    const parsed = JSON.parse(content);
    if (parsed.type === "question" && parsed.question) return parsed.question;
    if (parsed.type === "result" && parsed.recommendation) return parsed.recommendation;
  } catch {
    return content;
  }
  return content;
}
