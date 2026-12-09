"use client";

import { useEffect, useState } from "react";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";
import { formatClock } from "../_lib/session-store";

/**
 * Shows that this lessons page is hidden, not unmounted, when you leave it
 * (/architecture/navigation#persistent-layouts).
 *
 * - The click count is plain useState. It is still there when you return.
 * - The seconds counter ticks from an interval set up in an effect. Hiding
 *   the page runs the effect's cleanup, which clears the interval, so the
 *   counter pauses while you're away and resumes when you're back.
 * - The log records each setup and cleanup with the time it happened.
 */
export function ActivityProbe() {
  const [clicks, setClicks] = useState(0);
  const [visibleSeconds, setVisibleSeconds] = useState(0);
  const events = useEventLogStore();

  useEffect(() => {
    events.log(`Effect setup ran at ${formatClock(Date.now())}`, "mount");
    const timer = window.setInterval(() => setVisibleSeconds((s) => s + 1), 1000);
    return () => {
      window.clearInterval(timer);
      events.log(`Effect cleanup ran at ${formatClock(Date.now())}`, "cleanup");
    };
  }, [events]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <div className="grid gap-1">
          <span className="text-sm text-ink-2">Clicks (useState)</span>
          <div className="flex items-center gap-3">
            <output aria-label="Clicks" className="text-3xl font-extrabold tabular-nums text-ink">
              {clicks}
            </output>
            <Button onClick={() => setClicks((c) => c + 1)}>Add a click</Button>
          </div>
        </div>
        <div className="grid gap-1">
          <span className="text-sm text-ink-2">Seconds this page has been visible</span>
          <output aria-label="Seconds visible" className="text-3xl font-extrabold tabular-nums text-ink">
            {visibleSeconds}
          </output>
        </div>
      </div>
      <EventLog store={events} title="This page’s effect" />
      <p className="text-sm text-ink-3">
        In development, Strict Mode runs an extra cleanup and setup right after the first setup, and can do it
        again when a hidden page is shown. Production runs one setup per show and one cleanup per hide.
      </p>
    </div>
  );
}
