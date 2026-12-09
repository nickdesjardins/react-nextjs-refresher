"use client";

import { useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

type Era = "then" | "now";

export type ThenNowSwitchProps = {
  /** Already-rendered content (e.g. a server-highlighted <CodeBlock />). */
  then: ReactNode;
  now: ReactNode;
  thenLabel: string;
  nowLabel: string;
  thenCaption: ReactNode;
  nowCaption: ReactNode;
};

/**
 * A Client Component that switches between two pieces of server-rendered UI.
 *
 * The code samples are highlighted by Shiki inside Server Components and
 * passed in as props. This component only owns the "which one is visible"
 * state, so the highlighter never reaches the browser bundle. This is the
 * "pass Server Components as props to Client Components" pattern.
 */
export function ThenNowSwitch({ then, now, thenLabel, nowLabel, thenCaption, nowCaption }: ThenNowSwitchProps) {
  const [era, setEra] = useState<Era>("then");

  const option = (value: Era, label: string) => (
    <button
      type="button"
      aria-pressed={era === value}
      onClick={() => setEra(value)}
      className={cx(
        "rounded-md px-3.5 py-1.5 text-sm font-bold transition-colors",
        era === value ? "bg-ink text-paper" : "text-ink-2 hover:bg-sunken hover:text-ink",
      )}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div role="group" aria-label="Show the code from" className="inline-flex gap-1 rounded-lg border border-rule bg-surface p-1">
        {option("then", thenLabel)}
        {option("now", nowLabel)}
      </div>
      <div className="mt-4" hidden={era !== "then"}>
        {then}
        <p className="mt-3 max-w-[62ch] text-[0.97rem] text-ink-2">{thenCaption}</p>
      </div>
      <div className="mt-4" hidden={era !== "now"}>
        {now}
        <p className="mt-3 max-w-[62ch] text-[0.97rem] text-ink-2">{nowCaption}</p>
      </div>
    </div>
  );
}
