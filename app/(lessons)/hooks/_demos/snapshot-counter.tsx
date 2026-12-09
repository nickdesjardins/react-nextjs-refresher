"use client";

import { useState } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";

/**
 * Live demo for /hooks#state-snapshots.
 *
 * Three handlers that look almost the same and behave differently:
 * - addThreeWithValue:   setCount(count + 1) three times adds 1
 * - addThreeWithUpdater: setCount((c) => c + 1) three times adds 3
 * - readLater:           a timeout created during a render keeps that render's `count`
 *
 * <CommitCounter> shows that each click causes one render, however many
 * setters run: React batches the updates made in one event.
 */
export function SnapshotCounter() {
  const [count, setCount] = useState(0);
  // Log lines go to an external store, so logging never re-renders this component.
  const events = useEventLogStore();

  function addThreeWithValue() {
    // `count` is this render's snapshot. All three calls ask for the same
    // value (count + 1), so the total goes up by 1.
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    events.log(`setCount(${count} + 1) three times: asks for ${count + 1}`);
  }

  function addThreeWithUpdater() {
    // React queues the updaters and runs them in order during the next
    // render. Each receives the result of the one before it: +3.
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    events.log(`setCount((c) => c + 1) three times: asks for ${count + 3}`);
  }

  function readLater() {
    // This closure belongs to the current render, so it keeps seeing the
    // `count` it was created with, whatever happens before the timer fires.
    events.log(`Scheduled a read in 3 seconds while count is ${count}`);
    window.setTimeout(() => {
      events.log(`3 seconds later, the timeout still sees count = ${count}`, "warn");
    }, 3000);
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-baseline gap-4">
        <output aria-label="Count" className="text-5xl font-extrabold tabular-nums text-ink">
          {count}
        </output>
        <CommitCounter />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button className="font-mono" onClick={addThreeWithValue}>
          {"setCount(count + 1) ×3"}
        </Button>
        <Button className="font-mono" onClick={addThreeWithUpdater}>
          {"setCount((c) => c + 1) ×3"}
        </Button>
        <Button variant="ghost" onClick={readLater}>
          Read count in 3 seconds
        </Button>
        <Button variant="ghost" onClick={() => setCount(0)}>
          Reset
        </Button>
      </div>

      <EventLog store={events} title="What each click asked for" />
    </div>
  );
}
