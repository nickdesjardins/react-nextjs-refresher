"use client";

import { createContext, use, useContext, useId, useState, type ReactNode } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { Release } from "../_lib/fixtures";
import { formatDay, type DateStyle } from "../_lib/format";

/**
 * use(Context) demo. A Client Component file: it holds state and reads
 * context, and only Client Components can do either.
 *
 * DateStyleProvider keeps the chosen date style in state and provides it
 * through DateStyleContext. Two release cards read it:
 *
 * - ReleaseCardWithUse calls use(DateStyleContext) after an early return,
 *   so it reads the context only while its details are shown.
 * - ReleaseCardWithUseContext calls useContext at the top, as every hook
 *   must, so it reads the context on every render, details or not.
 *
 * When a context value changes, React re-renders the components that read
 * that context during their last render. Each card's CommitCounter shows the
 * difference.
 */

export const DateStyleContext = createContext<DateStyle>("medium");

const DATE_STYLES: readonly { value: DateStyle; label: string }[] = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
];

/**
 * Holds the date style and provides it to everything inside. `children` can
 * be Server Components: they render on the server and pass through as-is.
 */
export function DateStyleProvider({ children }: { children: ReactNode }) {
  const [style, setStyle] = useState<DateStyle>("medium");
  const labelId = useId();

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p id={labelId} className="text-sm font-semibold text-ink">
          Date style
        </p>
        <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-1.5">
          {DATE_STYLES.map((option) => (
            <Button
              key={option.value}
              size="sm"
              variant={style === option.value ? "primary" : "secondary"}
              aria-pressed={style === option.value}
              onClick={() => setStyle(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>
      <DateStyleContext value={style}>{children}</DateStyleContext>
    </div>
  );
}

type ReleaseCardProps = { release: Release };

/** Reads the date style with use(), after an early return. */
export function ReleaseCardWithUse({ release }: ReleaseCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const header = (
    <CardHeader api="use(DateStyleContext)" release={release} showDetails={showDetails} onShowDetailsChange={setShowDetails}>
      <CommitCounter />
    </CardHeader>
  );

  if (!showDetails) {
    return <CardFrame label="Card that reads the context with use()">{header}</CardFrame>;
  }

  // A hook can't come after an early return. use() can: React reads the
  // context only on renders that get this far.
  const style = use(DateStyleContext);
  return (
    <CardFrame label="Card that reads the context with use()">
      {header}
      <ReleaseDetails release={release} style={style} />
    </CardFrame>
  );
}

/** Reads the date style with useContext, which has to run on every render. */
export function ReleaseCardWithUseContext({ release }: ReleaseCardProps) {
  const style = useContext(DateStyleContext);
  const [showDetails, setShowDetails] = useState(false);
  const header = (
    <CardHeader
      api="useContext(DateStyleContext)"
      release={release}
      showDetails={showDetails}
      onShowDetailsChange={setShowDetails}
    >
      <CommitCounter />
    </CardHeader>
  );

  if (!showDetails) {
    return <CardFrame label="Card that reads the context with useContext">{header}</CardFrame>;
  }

  return (
    <CardFrame label="Card that reads the context with useContext">
      {header}
      <ReleaseDetails release={release} style={style} />
    </CardFrame>
  );
}

function CardFrame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <article aria-label={label} className="rounded-lg border border-rule bg-paper p-3">
      {children}
    </article>
  );
}

type CardHeaderProps = {
  api: string;
  release: Release;
  showDetails: boolean;
  onShowDetailsChange: (showDetails: boolean) => void;
  /** The parent card's CommitCounter, so it counts the card's renders. */
  children: ReactNode;
};

function CardHeader({ api, release, showDetails, onShowDetailsChange, children }: CardHeaderProps) {
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <code className="font-mono text-xs text-ink-2">{api}</code>
        {children}
      </div>
      <p className="font-semibold text-ink">
        {release.version} {release.title}
      </p>
      <Switch
        label="Show details"
        checked={showDetails}
        onChange={(event) => onShowDetailsChange(event.target.checked)}
      />
    </div>
  );
}

function ReleaseDetails({ release, style }: { release: Release; style: DateStyle }) {
  return (
    <div className="mt-3 border-t border-rule pt-3 text-sm">
      {/* <output>: the date changes when you pick another style. */}
      <output className="block text-ink-2">
        Released <time dateTime={release.date}>{formatDay(release.date, style)}</time>
      </output>
      <p className="mt-1 text-ink-3">{release.notes}</p>
    </div>
  );
}
