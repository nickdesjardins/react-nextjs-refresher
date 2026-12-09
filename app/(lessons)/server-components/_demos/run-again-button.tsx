"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

/**
 * Nested Suspense demo: re-runs the route's server work.
 *
 * router.refresh() asks the server to render the current route again and
 * merges the new output into the page without losing client state. It runs
 * as a transition, so content already on screen stays visible until the new
 * output is ready; calling it from our own transition gives us isPending for
 * that whole time.
 */
export function RunAgainButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary" onClick={() => startTransition(() => router.refresh())} disabled={isPending}>
        {isPending ? "Running on the server…" : "Run both versions again"}
      </Button>
      <span role="status" className="text-sm text-ink-3">
        {isPending ? "The server is rendering the route again." : ""}
      </span>
    </div>
  );
}
