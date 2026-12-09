"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic } from "react";
import { Button } from "@/components/ui/button";
import { usePlaygroundLog } from "./playground-log";

/**
 * router.refresh() in the playground layout
 * (/architecture/navigation#persistent-layouts).
 *
 * Switching tabs never re-renders the layout on the server, so its server
 * timestamp stays put. refresh() asks the server to render the current
 * route again, layout included, and merges the result without touching
 * client state: the counters and the note keep their values.
 *
 * The pending flag follows the interactive-apps guide: useOptimistic(false)
 * set inside startTransition stays true until the refresh has rendered.
 */
export function RefreshButton() {
  const router = useRouter();
  const log = usePlaygroundLog();
  const [isPending, setIsPending] = useOptimistic(false);

  function refresh() {
    log.log("router.refresh(): the server renders the layout and the page again");
    startTransition(() => {
      setIsPending(true);
      router.refresh();
    });
  }

  return (
    <Button onClick={refresh} disabled={isPending}>
      {isPending ? "Refreshing…" : "Refresh the Server Components"}
    </Button>
  );
}
