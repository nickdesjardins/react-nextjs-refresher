"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { usePlaygroundLog } from "./playground-log";

/**
 * Page-level state for /architecture/navigation#persistent-layouts.
 *
 * Each playground tab renders its own counter. When you leave a tab, Next
 * hides the page with <Activity> instead of unmounting it: the count
 * survives, and the effect below is cleaned up. When you come back, the
 * effect runs again. Both lines go to the layout's shared log, which stays
 * mounted the whole time.
 */
export function TabCounter({ page }: { page: string }) {
  const [count, setCount] = useState(0);
  const log = usePlaygroundLog();

  useEffect(() => {
    log.log(`${page}: effect set up (page shown)`, "mount");
    return () => log.log(`${page}: effect cleaned up (page hidden or removed)`, "cleanup");
  }, [log, page]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <output aria-label={`${page} counter`} className="text-3xl font-extrabold tabular-nums text-ink">
        {count}
      </output>
      <Button onClick={() => setCount((c) => c + 1)}>Add one to this page’s counter</Button>
    </div>
  );
}
