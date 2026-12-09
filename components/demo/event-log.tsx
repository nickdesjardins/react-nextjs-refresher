"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { cx } from "@/lib/cx";

export type LogTone = "info" | "mount" | "cleanup" | "warn" | "success";

export type LogEntry = {
  id: number;
  /** Milliseconds since the first entry (or since the last clear). */
  elapsedMs: number;
  message: string;
  tone: LogTone;
};

export type EventLogStore = {
  log: (message: string, tone?: LogTone) => void;
  clear: () => void;
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => readonly LogEntry[];
};

/**
 * A tiny external store for demo logs.
 *
 * Why an external store instead of useState? Demos log from effects
 * ("connected", "cleanup ran"). Writing to React state from an effect would
 * re-render the component doing the logging and muddy the very behavior the
 * demo is showing. Here only <EventLog>, which subscribes through
 * useSyncExternalStore, re-renders when a line is added.
 *
 * Call `log()` from effects and event handlers, never during render.
 */
export function createEventLogStore(limit = 40): EventLogStore {
  let entries: readonly LogEntry[] = [];
  let nextId = 1;
  let startedAt: number | null = null;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());

  return {
    log(message, tone = "info") {
      const now = performance.now();
      startedAt ??= now;
      const entry: LogEntry = { id: nextId++, elapsedMs: Math.round(now - startedAt), message, tone };
      entries = [...entries, entry].slice(-limit);
      emit();
    },
    clear() {
      entries = [];
      startedAt = null;
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => entries,
  };
}

/** Creates one log store for the lifetime of the calling component. Does not subscribe. */
export function useEventLogStore(limit?: number): EventLogStore {
  const [store] = useState(() => createEventLogStore(limit));
  return store;
}

const NO_ENTRIES: readonly LogEntry[] = [];

const TONE_CLASS: Record<LogTone, string> = {
  info: "text-ink-2",
  mount: "text-success",
  // Neutral: marigold is reserved for "Client Component".
  cleanup: "text-ink-3",
  warn: "text-danger",
  success: "text-success",
};

export type EventLogProps = {
  store: EventLogStore;
  title?: string;
  emptyText?: string;
  className?: string;
};

/** Renders a log store. Subscribes with useSyncExternalStore. */
export function EventLog({ store, title = "Event log", emptyText = "Nothing logged yet.", className }: EventLogProps) {
  const entries = useSyncExternalStore(store.subscribe, store.getSnapshot, () => NO_ENTRIES);

  return (
    <div className={cx("rounded-lg border border-rule bg-paper", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-rule px-3 py-1.5">
        <p className="text-sm font-bold text-ink">{title}</p>
        <Button size="sm" variant="ghost" onClick={store.clear} disabled={entries.length === 0}>
          Clear
        </Button>
      </div>
      <ol role="log" aria-label={title} className="max-h-56 overflow-y-auto px-3 py-2 font-mono text-[0.78rem] leading-relaxed">
        {entries.length === 0 ? (
          <li className="list-none text-ink-3">{emptyText}</li>
        ) : (
          entries.map((entry) => (
            <li key={entry.id} className="flex gap-3">
              <span className="w-16 shrink-0 text-right tabular-nums text-ink-3">+{entry.elapsedMs}ms</span>
              {/* wrap-anywhere: a long unbroken value, such as echoed input, wraps instead of widening the log. */}
              <span className={cx("min-w-0 wrap-anywhere", TONE_CLASS[entry.tone])}>{entry.message}</span>
            </li>
          ))
        )}
      </ol>
    </div>
  );
}
