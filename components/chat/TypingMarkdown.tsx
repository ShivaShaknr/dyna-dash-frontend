"use client";

import { useEffect, useRef, useState } from "react";
import { MarkdownContent } from "./MarkdownContent";

type TypingMarkdownProps = {
  content: string;
  animate?: boolean;
  className?: string;
  onComplete?: () => void;
  onProgress?: () => void;
};

function getTypingPace(length: number) {
  if (length > 500) return { charsPerTick: 5, intervalMs: 14 };
  if (length > 250) return { charsPerTick: 3, intervalMs: 16 };
  return { charsPerTick: 2, intervalMs: 18 };
}

export function TypingMarkdown({
  content,
  animate = false,
  className,
  onComplete,
  onProgress,
}: TypingMarkdownProps) {
  const [displayed, setDisplayed] = useState(animate ? "" : content);
  const [done, setDone] = useState(!animate);
  const onCompleteRef = useRef(onComplete);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onProgressRef.current = onProgress;
  }, [onComplete, onProgress]);

  useEffect(() => {
    if (!animate) {
      setDisplayed(content);
      setDone(true);
      return;
    }

    let index = 0;
    const { charsPerTick, intervalMs } = getTypingPace(content.length);
    setDisplayed("");
    setDone(false);

    const timerId = window.setInterval(() => {
      index = Math.min(index + charsPerTick, content.length);
      setDisplayed(content.slice(0, index));
      onProgressRef.current?.();

      if (index >= content.length) {
        window.clearInterval(timerId);
        setDone(true);
        onCompleteRef.current?.();
      }
    }, intervalMs);

    return () => window.clearInterval(timerId);
  }, [animate, content]);

  return (
    <div className={className}>
      <MarkdownContent content={displayed} />
      {!done && (
        <span
          aria-hidden
          className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] animate-pulse bg-zinc-500 align-baseline"
        />
      )}
    </div>
  );
}
