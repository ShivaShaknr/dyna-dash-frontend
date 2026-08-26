type ChatHeaderProps = {
  onClearChat: () => void;
  hasMessages: boolean;
};

export function ChatHeader({ onClearChat, hasMessages }: ChatHeaderProps) {
  return (
    <header className="flex w-full items-center justify-between px-4 py-3">
      <div className="mx-auto flex w-full items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-white">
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
          </div>
          <h1 className="text-[15px] font-semibold tracking-tight text-zinc-900">
            Dyna Dash
          </h1>
        </div>

        {hasMessages && (
          <button
            type="button"
            onClick={onClearChat}
            className="rounded-full px-3 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-700"
          >
            New chat
          </button>
        )}
      </div>
    </header>
  );
}
