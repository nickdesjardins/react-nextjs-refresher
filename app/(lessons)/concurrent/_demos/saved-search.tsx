"use client";

import { useDeferredValue, useEffect, useRef, useState } from "react";
import { EventLog, useEventLogStore, type EventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ROUNDS_PER_ROW, SLOW_ROWS } from "../_lib/busy-work";
import { now, since } from "../_lib/clock";
import type { LogWorkload } from "./deferred-search";
import { SlowLog } from "./slow-log";

const SAVED_QUERY: string = "500";

/**
 * Second demo for /concurrent#use-deferred-value: the initial value.
 *
 * Opening the saved search mounts <SavedResults>, whose first render has no
 * older value to fall back on. With an initial value, that first render uses
 * "" (cheap) and React renders the saved query in the background. Without
 * one, the first render is the full, slow list, and the click waits for it.
 */
export function SavedSearch({ lines = SLOW_ROWS, rounds = ROUNDS_PER_ROW }: LogWorkload) {
  const [withInitial, setWithInitial] = useState(true);
  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const events = useEventLogStore();

  function toggle() {
    if (openedAt !== null) {
      setOpenedAt(null);
      events.log("Closed the saved search");
    } else {
      events.log("Clicked “Open the saved search”");
      setOpenedAt(now());
    }
  }

  return (
    <div className="grid gap-4">
      <Switch
        label="Pass an initial value to useDeferredValue"
        checked={withInitial}
        onChange={(event) => {
          // The initial value only matters on mount, so start over.
          setWithInitial(event.target.checked);
          setOpenedAt(null);
          events.clear();
        }}
      />

      <div>
        <Button onClick={toggle} aria-expanded={openedAt !== null}>
          {openedAt !== null ? "Close the saved search" : `Open the saved search “${SAVED_QUERY}”`}
        </Button>
      </div>

      {openedAt !== null ? (
        <SavedResults withInitial={withInitial} openedAt={openedAt} lines={lines} rounds={rounds} events={events} />
      ) : null}

      <EventLog store={events} title="Timeline" emptyText="Open the saved search to start the timeline." />
    </div>
  );
}

type SavedResultsProps = Required<LogWorkload> & {
  withInitial: boolean;
  openedAt: number;
  events: EventLogStore;
};

function SavedResults({ withInitial, openedAt, lines, rounds, events }: SavedResultsProps) {
  const query = useDeferredValue(SAVED_QUERY, withInitial ? "" : undefined);

  // Log each value when it reaches the screen. The ref skips Strict Mode's
  // second run of the same effect in development.
  const logged = useRef<string | null>(null);
  useEffect(() => {
    if (logged.current === query) return;
    logged.current = query;
    if (query === "") {
      events.log(`Panel on screen with the initial value, ${since(openedAt)} ms after the click`);
    } else {
      events.log(`Results for “${query}” on screen, ${since(openedAt)} ms after the click`, "success");
    }
  }, [query, openedAt, events]);

  return (
    <div className="rounded-lg border border-rule bg-surface p-4">
      <SlowLog query={query} lines={lines} rounds={rounds} emptyText="Rendering the saved search in the background…" />
    </div>
  );
}
