"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { expireSnapshot } from "../_lib/actions";

/**
 * Client leaf for /architecture/rendering#caching.
 *
 * Calls the expireSnapshot Server Action, which runs updateTag() on the
 * server. Next.js re-renders the current route in the action's response, so
 * there is no router.refresh() here: the transition stays pending until that
 * response, with the refilled snapshot, has been rendered.
 */
export function ExpireSnapshotButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Button
        variant="primary"
        onClick={() =>
          startTransition(async () => {
            await expireSnapshot();
          })
        }
      >
        Expire the cache tag
      </Button>
      <p role="status" className="text-sm text-ink-3">
        {isPending ? "Running updateTag, then refilling the cache…" : ""}
      </p>
    </div>
  );
}
