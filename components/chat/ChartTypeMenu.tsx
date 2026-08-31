"use client";

import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import type { GraphConfig } from "@/lib/api/chat";

type ChartType = GraphConfig["type"];

const CHART_OPTIONS: { value: ChartType; label: string }[] = [
  { value: "line", label: "Linegraph" },
  { value: "pie", label: "Piechart" },
  { value: "bar", label: "Bargraph" },
];

type ChartTypeMenuProps = {
  currentType: ChartType;
  onTypeChange: (type: ChartType) => void;
};

export function ChartTypeMenu({ currentType, onTypeChange }: ChartTypeMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (type: ChartType) => {
    if (type === currentType) return;
    onTypeChange(type);
    setOpen(false);
  };

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        aria-label="Chart options"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600",
          open && "bg-zinc-100 text-zinc-600",
        )}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
          <circle cx="5" cy="12" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="19" cy="12" r="1.5" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-1 min-w-[9.5rem] overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-lg"
        >
          {CHART_OPTIONS.map((option) => {
            const isActive = option.value === currentType;

            return (
              <button
                key={option.value}
                type="button"
                role="menuitem"
                disabled={isActive}
                onClick={() => handleSelect(option.value)}
                className={cn(
                  "flex w-full items-center px-3 py-2 text-left text-[13px] transition-colors",
                  isActive
                    ? "cursor-not-allowed text-zinc-300"
                    : "text-zinc-700 hover:bg-zinc-50",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
