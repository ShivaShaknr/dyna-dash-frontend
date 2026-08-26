import { cn } from "@/lib/utils";
import type { MessageRole } from "./types";

type ChatAvatarProps = {
  role: MessageRole;
  className?: string;
};

export function ChatAvatar({ role, className }: ChatAvatarProps) {
  const isAssistant = role === "assistant";

  return (
    <div
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
        isAssistant
          ? "bg-zinc-900 text-white"
          : "bg-zinc-900 text-white",
        className,
      )}
      aria-hidden="true"
    >
      {isAssistant ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3v2m0 14v2M5.6 5.6l1.4 1.4m10 10 1.4 1.4M3 12h2m14 0h2M5.6 18.4l1.4-1.4m10-10 1.4-1.4"
          />
          <circle cx="12" cy="12" r="4" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20 21a8 8 0 0 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
          />
        </svg>
      )}
    </div>
  );
}
