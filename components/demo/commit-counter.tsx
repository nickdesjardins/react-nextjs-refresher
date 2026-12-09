"use client";

import { useEffect, useRef } from "react";
import { cx } from "@/lib/cx";

/**
 * Shows how many times the component rendering it has committed.
 *
 * Drop <CommitCounter /> into any component's JSX. It is not memoized, so it
 * re-renders whenever its parent re-renders, and therefore counts the
 * parent's renders.
 *
 * How it works without causing extra renders:
 * - The count lives in a ref, because changing it must NOT trigger a render.
 * - It is written to the DOM inside an effect. Reading or writing
 *   `ref.current` during render is not allowed (it makes render impure).
 * - In development, StrictMode runs mount effects twice. `thisRender` is a
 *   fresh object per render, so re-running the SAME commit's effect is
 *   detected and not counted twice.
 */
export function CommitCounter({ label = "renders", className }: { label?: string; className?: string }) {
  const count = useRef(0);
  const lastCountedRender = useRef<object | null>(null);
  const output = useRef<HTMLSpanElement>(null);
  const thisRender = {};

  useEffect(() => {
    if (lastCountedRender.current === thisRender) return;
    lastCountedRender.current = thisRender;
    count.current += 1;
    if (output.current) output.current.textContent = String(count.current);
  });

  return (
    <span
      className={cx(
        "inline-flex items-baseline gap-1 rounded-md bg-sunken px-2 py-0.5 text-xs text-ink-2",
        className,
      )}
    >
      <span ref={output} className="font-bold tabular-nums text-ink" data-testid="commit-count">
        0
      </span>
      {label}
    </span>
  );
}
