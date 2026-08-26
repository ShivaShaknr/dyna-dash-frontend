import type { GraphConfig } from "@/lib/api/chat";

export type MessageRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  graph?: GraphConfig;
  data?: Record<string, unknown>[];
};

export const SUGGESTED_PROMPTS = [
  "What insights can you show me today?",
  "Summarize my latest dashboard metrics",
  "Help me analyze sales trends",
  "Explain how to use this assistant",
] as const;
