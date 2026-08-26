type ChatWelcomeProps = {
  onSelectPrompt: (prompt: string) => void;
};

export function ChatWelcome({ onSelectPrompt }: ChatWelcomeProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center animate-fade-in">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-900 text-white shadow-sm">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-7 w-7"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 3v2m0 14v2M5.6 5.6l1.4 1.4m10 10 1.4 1.4M3 12h2m14 0h2M5.6 18.4l1.4-1.4m10-10 1.4-1.4"
          />
          <circle cx="12" cy="12" r="4" />
        </svg>
      </div>

      <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">
        How can I help you today?
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
        Ask about metrics, trends, or comparisons — I&apos;ll answer with text or
        charts.
      </p>

      {/* <div className="mt-8 grid w-full max-w-xl gap-2 sm:grid-cols-2">
        {[
          "Compare venues by bookings",
          "Show sales trend over time",
          "What are my top performing metrics?",
          "Summarize recent dashboard activity",
        ].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSelectPrompt(prompt)}
            className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-left text-sm leading-6 text-zinc-700 transition-colors hover:bg-zinc-50"
          >
            {prompt}
          </button>
        ))}
      </div> */}
    </div>
  );
}
