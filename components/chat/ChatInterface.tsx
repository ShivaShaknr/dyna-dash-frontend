"use client";

import { sendChatMessage } from "@/lib/api/chat";
import { resetSessionId } from "@/lib/session";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChatHeader } from "./ChatHeader";
import { ChatInput } from "./ChatInput";
import { ChatMessage } from "./ChatMessage";
import { ChatWelcome } from "./ChatWelcome";
import { TypingIndicator } from "./TypingIndicator";
import type { ChatMessage as ChatMessageType } from "./types";

function createMessage(
  role: ChatMessageType["role"],
  content: string,
  extras?: Pick<ChatMessageType, "graph" | "data" | "animateText">,
): ChatMessageType {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    timestamp: new Date(),
    ...extras,
  };
}

export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [isAnimatingText, setIsAnimatingText] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef("");

  const isBusy = isWaiting || isAnimatingText;

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  useEffect(() => {
    sessionIdRef.current = resetSessionId();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isWaiting, scrollToBottom]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const distanceFromBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight;
      setShowScrollButton(distanceFromBottom > 120);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const finishTextAnimation = useCallback((messageId: string) => {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === messageId
          ? { ...message, animateText: false }
          : message,
      ),
    );
    setIsAnimatingText(false);
  }, []);

  const appendAssistantMessage = useCallback(
    (
      content: string,
      extras?: Pick<ChatMessageType, "graph" | "data">,
    ) => {
      const shouldAnimate = Boolean(content.trim());
      const assistantMessage = createMessage("assistant", content, {
        ...extras,
        animateText: shouldAnimate,
      });
      setMessages((prev) => [...prev, assistantMessage]);
      if (shouldAnimate) {
        setIsAnimatingText(true);
      }
      return assistantMessage.id;
    },
    [],
  );

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isBusy) return;

      if (!sessionIdRef.current) {
        sessionIdRef.current = resetSessionId();
      }

      const userMessage = createMessage("user", trimmed);
      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
      setIsWaiting(true);

      try {
        const response = await sendChatMessage(trimmed, sessionIdRef.current);
        sessionIdRef.current = response.sessionId;

        appendAssistantMessage(response.answer || "No answer returned.", {
          graph:
            response.response.type === "graph"
              ? response.response.graph
              : undefined,
          data: response.data,
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";

        appendAssistantMessage(
          `Sorry, I couldn't process your request. ${errorMessage}`,
        );
      } finally {
        setIsWaiting(false);
      }
    },
    [appendAssistantMessage, isBusy],
  );

  const handleClearChat = () => {
    setMessages([]);
    setInputValue("");
    setIsWaiting(false);
    setIsAnimatingText(false);
    sessionIdRef.current = resetSessionId();
  };

  const handleSelectPrompt = (prompt: string) => {
    void sendMessage(prompt);
  };

  const handleRegenerate = useCallback(
    async (messageId: string) => {
      if (isBusy) return;

      const index = messages.findIndex((message) => message.id === messageId);
      if (index <= 0) return;

      const previousUser = [...messages]
        .slice(0, index)
        .reverse()
        .find((message) => message.role === "user");

      if (!previousUser) return;

      setMessages((prev) => prev.slice(0, index));
      setIsWaiting(true);

      try {
        if (!sessionIdRef.current) {
          sessionIdRef.current = resetSessionId();
        }

        const response = await sendChatMessage(
          previousUser.content,
          sessionIdRef.current,
        );
        sessionIdRef.current = response.sessionId;

        appendAssistantMessage(response.answer || "No answer returned.", {
          graph:
            response.response.type === "graph"
              ? response.response.graph
              : undefined,
          data: response.data,
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";

        appendAssistantMessage(
          `Sorry, I couldn't process your request. ${errorMessage}`,
        );
      } finally {
        setIsWaiting(false);
      }
    },
    [appendAssistantMessage, isBusy, messages],
  );

  return (
    <div className="flex h-dvh w-full flex-col bg-[#f7f7f8]">
      <div className="relative flex h-full w-full flex-col overflow-hidden">
        <ChatHeader
          onClearChat={handleClearChat}
          hasMessages={messages.length > 0}
        />

        <div
          ref={scrollContainerRef}
          className="flex flex-1 flex-col overflow-y-auto overscroll-contain"
        >
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col">
            {messages.length === 0 && !isWaiting ? (
              <ChatWelcome onSelectPrompt={handleSelectPrompt} />
            ) : (
              <div className="flex flex-col py-2 pb-6">
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    onRegenerate={
                      message.role === "assistant" && !isBusy
                        ? () => void handleRegenerate(message.id)
                        : undefined
                    }
                    onTypingComplete={
                      message.animateText
                        ? () => finishTextAnimation(message.id)
                        : undefined
                    }
                    onTypingProgress={
                      message.animateText
                        ? () => scrollToBottom("auto")
                        : undefined
                    }
                  />
                ))}
                {isWaiting && <TypingIndicator />}
                <div ref={messagesEndRef} className="h-px shrink-0" />
              </div>
            )}
          </div>
        </div>

        {showScrollButton && (
          <button
            type="button"
            onClick={() => scrollToBottom()}
            aria-label="Scroll to bottom"
            className="absolute bottom-28 left-1/2 z-10 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-md transition-colors hover:bg-zinc-50"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          </button>
        )}

        <ChatInput
          value={inputValue}
          onChange={setInputValue}
          onSubmit={() => void sendMessage(inputValue)}
          disabled={isBusy}
        />
      </div>
    </div>
  );
}
