"use client";

import DynamicChart from "@/src/components/DynamicChart";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { ChartTypeMenu } from "./ChartTypeMenu";
import { ChatAvatar } from "./ChatAvatar";
import { MessageActions } from "./MessageActions";
import { TypingMarkdown } from "./TypingMarkdown";
import type { ChatMessage as ChatMessageType } from "./types";

type ChatMessageProps = {
  message: ChatMessageType;
  onRegenerate?: () => void;
  onTypingComplete?: () => void;
  onTypingProgress?: () => void;
};

function formatMessageTime(timestamp: Date) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(timestamp instanceof Date ? timestamp : new Date(timestamp));
}

function humanizeKey(key: string) {
  return key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

function getChartTitle(
  graph: NonNullable<ChatMessageType["graph"]>,
  chartType: NonNullable<ChatMessageType["graph"]>["type"],
) {
  const { xKey, yKey } = graph;

  if (chartType === "pie") return humanizeKey(yKey);
  if (chartType === "line") return `${humanizeKey(yKey)} trend`;
  return `${humanizeKey(yKey)} by ${humanizeKey(xKey)}`;
}

export function ChatMessage({
  message,
  onRegenerate,
  onTypingComplete,
  onTypingProgress,
}: ChatMessageProps) {
  const isUser = message.role === "user";
  const showGraph =
    !isUser && message.graph && message.data && message.data.length > 0;
  const hasText = Boolean(message.content?.trim());
  const timeLabel = formatMessageTime(message.timestamp);
  const isAnimating = Boolean(message.animateText);
  const [chartType, setChartType] = useState(
    message.graph?.type ?? "bar",
  );

  if (isUser) {
    return (
      <div className="flex items-start justify-end gap-3 px-4 py-3 animate-fade-in">
        <div className="flex max-w-[min(100%,36rem)] flex-col items-end gap-1">
          <div className="rounded-[22px] bg-zinc-900 px-4 py-2.5 text-[15px] leading-relaxed text-white">
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          </div>
          <time
            dateTime={
              message.timestamp instanceof Date
                ? message.timestamp.toISOString()
                : new Date(message.timestamp).toISOString()
            }
            className="px-1 text-[11px] tabular-nums text-zinc-400"
          >
            {timeLabel}
          </time>
        </div>
        <ChatAvatar role="user" />
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 px-4 py-3 animate-fade-in">
      <ChatAvatar role="assistant" />

      <div className="flex min-w-0 max-w-[min(100%,42rem)] flex-1 flex-col gap-3">
        <div className="rounded-2xl bg-zinc-200/80 px-4 py-3">
          {showGraph && message.graph && (
            <div className="rounded-xl border border-zinc-300/70 bg-white">
              <div className="flex items-start justify-between gap-3 px-4 pt-4">
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold tracking-tight text-zinc-900">
                    {getChartTitle(message.graph, chartType)}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-zinc-500">
                    Results from your dashboard query
                  </p>
                </div>
                <ChartTypeMenu
                  currentType={chartType}
                  onTypeChange={setChartType}
                />
              </div>

              <div className="px-2 pb-4 pt-2 sm:px-3">
                <DynamicChart
                  type={chartType}
                  xKey={message.graph.xKey}
                  yKey={message.graph.yKey}
                  data={message.data ?? []}
                />
              </div>
            </div>
          )}

          {hasText && (
            <TypingMarkdown
              content={message.content}
              animate={isAnimating}
              onComplete={onTypingComplete}
              onProgress={onTypingProgress}
              className={cn(
                "text-[15px] leading-7 text-zinc-800",
                showGraph && "mt-3",
              )}
            />
          )}
        </div>

        {!isAnimating && (
          <div className="flex items-center gap-2">
            <MessageActions
              content={message.content}
              onRegenerate={onRegenerate}
              className="mt-0"
            />
            <time
              dateTime={
                message.timestamp instanceof Date
                  ? message.timestamp.toISOString()
                  : new Date(message.timestamp).toISOString()
              }
              className="mt-[0.45rem] text-[11px] tabular-nums text-zinc-400"
            >
              {timeLabel}
            </time>
          </div>
        )}
      </div>
    </div>
  );
}
