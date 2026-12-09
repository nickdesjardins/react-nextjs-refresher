"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Client island for /architecture/rendering#server-by-default.
 *
 * "use client" makes this file an entry point into the client bundle. This
 * component and the Button it imports are the only code from the demo that
 * your browser downloads. The panel next to it prints this very file: a
 * Server Component read it from disk and highlighted it before sending HTML.
 */
export function CounterIsland() {
  const [count, setCount] = useState(0);

  return (
    <div className="grid gap-3">
      <output aria-label="Clicks" className="text-4xl font-extrabold tabular-nums text-ink">
        {count}
      </output>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setCount((c) => c + 1)}>Add one</Button>
        <Button variant="ghost" onClick={() => setCount(0)} disabled={count === 0}>
          Reset
        </Button>
      </div>
    </div>
  );
}
