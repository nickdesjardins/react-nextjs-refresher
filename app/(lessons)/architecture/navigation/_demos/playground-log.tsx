"use client";

import { createContext, use, type ReactNode } from "react";
import { EventLog, useEventLogStore, type EventLogStore } from "@/components/demo/event-log";

/**
 * One event log for the whole navigation playground.
 *
 * The store is created by a Client Component inside playground/layout.tsx.
 * Layouts stay mounted while you move between their pages, so the log keeps
 * every line across tab switches: the tabs, the pages' effects and the
 * refresh button all write to it.
 */
const PlaygroundLogContext = createContext<EventLogStore | null>(null);

export function PlaygroundLogProvider({ children }: { children: ReactNode }) {
  const store = useEventLogStore(60);
  return <PlaygroundLogContext value={store}>{children}</PlaygroundLogContext>;
}

export function usePlaygroundLog(): EventLogStore {
  const store = use(PlaygroundLogContext);
  if (store === null) throw new Error("usePlaygroundLog() must be called inside <PlaygroundLogProvider>.");
  return store;
}

export function PlaygroundEventLog() {
  const store = usePlaygroundLog();
  return (
    <div className="grid gap-2">
      <EventLog
        store={store}
        title="Playground event log"
        emptyText="Switch tabs or refresh the Server Components. Lines from links, effects and refreshes show up here."
      />
      <p className="text-sm text-ink-3">
        In development, Strict Mode adds an extra cleanup and setup right after a page’s effect first runs, and can
        repeat them when a hidden page is shown again. A production build logs one setup per show and one cleanup
        per hide.
      </p>
    </div>
  );
}
