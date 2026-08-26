"use client";

import { cn } from "@/lib/utils";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
} from "react";

type ChatInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  placeholder?: string;
};

export function ChatInput({
  value,
  onChange,
  onSubmit,
  disabled = false,
  placeholder = "Ask anything about your dashboard...",
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [value]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value.trim() || disabled) return;
    onSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!value.trim() || disabled) return;
      onSubmit();
    }
  };

  const canSend = Boolean(value.trim()) && !disabled;

  return (
    <div className="w-full bg-gradient-to-t from-[#f7f7f8] via-[#f7f7f8] to-transparent px-4 pb-4 pt-2">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex w-full max-w-3xl items-end gap-2 rounded-[28px] border border-zinc-200/80 bg-white px-2 shadow-[0_4px_24px_rgba(0,0,0,0.06)]"
      >

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={disabled}
          placeholder={placeholder}
          aria-label="Message input"
          className="max-h-40 text-[12px] min-h-[40px] pl-[1rem] flex-1 resize-none bg-transparent py-2.5 leading-6 text-zinc-900 outline-none [scrollbar-width:none] [-ms-overflow-style:none] placeholder:text-zinc-400 disabled:cursor-not-allowed disabled:opacity-60 [&::-webkit-scrollbar]:hidden"
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className={cn(
            "mb-[0.35rem] flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all",
            canSend
              ? "bg-zinc-900 text-white hover:bg-zinc-700"
              : "cursor-not-allowed bg-zinc-200 text-zinc-400",
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4"
            stroke="currentColor"
            strokeWidth="2.25"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m5 12 7-7 7 7M12 5v14"
            />
          </svg>
        </button>
      </form>
    </div>
  );
}
