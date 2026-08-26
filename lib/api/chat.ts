export type GraphConfig = {
  type: "line" | "bar" | "pie";
  xKey: string;
  yKey: string;
};

export type AssistantResponse = {
  type: "text" | "graph";
  text: string;
  graph?: GraphConfig;
};

export type ChatResponse = {
  sessionId: string;
  question: string;
  answer: string;
  data: Record<string, unknown>[];
  response: AssistantResponse;
};

export type HistoryMessage = {
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
};

type AskApiResponse = {
  success: boolean;
  sessionId?: string;
  question?: string;
  data?: Record<string, unknown>[];
  response?: AssistantResponse;
  error?: string;
};

type HistoryApiResponse = {
  success: boolean;
  history?: HistoryMessage[];
  error?: string;
};

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
}

export async function sendChatMessage(
  question: string,
  sessionId: string,
): Promise<ChatResponse> {
  const response = await fetch(
    `${getBaseUrl()}/ask?question=${encodeURIComponent(question)}&sessionId=${encodeURIComponent(sessionId)}`,
  );

  const result = (await response.json().catch(() => ({}))) as AskApiResponse;

  if (!response.ok || !result.success || !result.response) {
    throw new Error(result.error ?? "Failed to send message");
  }

  return {
    sessionId: result.sessionId ?? sessionId,
    question: result.question ?? question,
    answer: result.response.text,
    data: result.data ?? [],
    response: result.response,
  };
}

export async function fetchChatHistory(
  sessionId: string,
): Promise<HistoryMessage[]> {
  const response = await fetch(`${getBaseUrl()}/history/${sessionId}`);
  const result = (await response.json().catch(() => ({}))) as HistoryApiResponse;

  if (!response.ok || !result.success) {
    throw new Error(result.error ?? "Failed to load history");
  }

  return result.history ?? [];
}

export function parseAssistantContent(content: string): {
  text: string;
  graph?: GraphConfig;
} {
  try {
    const parsed = JSON.parse(content) as AssistantResponse;
    return {
      text: parsed.text || content,
      graph: parsed.graph,
    };
  } catch {
    return { text: content };
  }
}
