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
  extras?: Pick<ChatMessageType, "graph" | "data">,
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
  const [isTyping, setIsTyping] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef("");

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  useEffect(() => {
    // Fresh conversation on every page load / refresh
    sessionIdRef.current = resetSessionId();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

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

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isTyping) return;

      if (!sessionIdRef.current) {
        sessionIdRef.current = resetSessionId();
      }

      const userMessage = createMessage("user", trimmed);
      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
      setIsTyping(true);

      try {
        const response = await sendChatMessage(trimmed, sessionIdRef.current);
        sessionIdRef.current = response.sessionId;

        const assistantMessage = createMessage(
          "assistant",
          response.answer || "No answer returned.",
          {
            graph:
              response.response.type === "graph"
                ? response.response.graph
                : undefined,
            data: response.data,
          },
        );
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";

        const assistantMessage = createMessage(
          "assistant",
          `Sorry, I couldn't process your request. ${errorMessage}`,
        );
        setMessages((prev) => [...prev, assistantMessage]);
      } finally {
        setIsTyping(false);
      }
    },
    [isTyping],
  );

  const handleClearChat = () => {
    setMessages([]);
    setInputValue("");
    setIsTyping(false);
    sessionIdRef.current = resetSessionId();
  };

  const handleSelectPrompt = (prompt: string) => {
    void sendMessage(prompt);
  };

  const handleRegenerate = useCallback(
    async (messageId: string) => {
      if (isTyping) return;

      const index = messages.findIndex((message) => message.id === messageId);
      if (index <= 0) return;

      const previousUser = [...messages]
        .slice(0, index)
        .reverse()
        .find((message) => message.role === "user");

      if (!previousUser) return;

      setMessages((prev) => prev.slice(0, index));
      setIsTyping(true);

      try {
        if (!sessionIdRef.current) {
          sessionIdRef.current = resetSessionId();
        }

        const response = await sendChatMessage(
          previousUser.content,
          sessionIdRef.current,
        );
        sessionIdRef.current = response.sessionId;

        const assistantMessage = createMessage(
          "assistant",
          response.answer || "No answer returned.",
          {
            graph:
              response.response.type === "graph"
                ? response.response.graph
                : undefined,
            data: response.data,
          },
        );
        setMessages((prev) => [...prev, assistantMessage]);
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";

        setMessages((prev) => [
          ...prev,
          createMessage(
            "assistant",
            `Sorry, I couldn't process your request. ${errorMessage}`,
          ),
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [isTyping, messages],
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
            {messages.length === 0 && !isTyping ? (
              <ChatWelcome onSelectPrompt={handleSelectPrompt} />
            ) : (
              <div className="flex flex-col py-2 pb-6">
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    onRegenerate={
                      message.role === "assistant"
                        ? () => void handleRegenerate(message.id)
                        : undefined
                    }
                  />
                ))}
                {isTyping && <TypingIndicator />}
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
          disabled={isTyping}
        />
      </div>
    </div>
  );
}
