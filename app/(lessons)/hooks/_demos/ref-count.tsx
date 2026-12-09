"use client";

import { useRef, useState } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { Button } from "@/components/ui/button";

/**
 * Live demo for /hooks#refs: a ref holds a value across renders without
 * causing them. A Client Component: it counts clicks.
 *
 * - State: every click asks React for a render, and the screen follows.
 * - Ref: every click mutates `clicks.current`. React doesn't know, so
 *   nothing renders until "Read the ref" copies the value into state.
 */
export function RefCountDemo() {
  const [stateClicks, setStateClicks] = useState(0);
  const clicks = useRef(0);
  const [lastRead, setLastRead] = useState<number | null>(null);

  return (
    <div className="grid gap-5">
      <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
        The <code className="font-mono text-ink">{"<RefCountDemo>"}</code> component
        <CommitCounter />
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid content-start gap-3 rounded-lg border border-rule p-4">
          <p className="font-mono text-sm text-ink">{"useState(0)"}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => setStateClicks((count) => count + 1)}>Count with state</Button>
            <output aria-label="State count" className="text-3xl font-extrabold tabular-nums text-ink">
              {stateClicks}
            </output>
          </div>
        </div>

        <div className="grid content-start gap-3 rounded-lg border border-rule p-4">
          <p className="font-mono text-sm text-ink">{"useRef(0)"}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => {
                // Mutating a ref in an event handler is fine. It never renders.
                clicks.current += 1;
              }}
            >
              Count with a ref
            </Button>
            <Button variant="ghost" onClick={() => setLastRead(clicks.current)}>
              Read the ref
            </Button>
          </div>
          <p className="text-sm text-ink-2">
            Ref value when last read:{" "}
            <output aria-label="Ref value when last read" className="font-bold tabular-nums text-ink">
              {lastRead ?? "not read yet"}
            </output>
          </p>
        </div>
      </div>
    </div>
  );
}
