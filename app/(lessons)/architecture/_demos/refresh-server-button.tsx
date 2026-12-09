"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/**
 * Client island for the render-time demo in /architecture#pages-router-map.
 *
 * router.refresh() asks the server to re-render the current route's Server
 * Components without a full page load. It doesn't touch server caches, so a
 * "use cache" result comes back unchanged while request-time work runs again.
 * Calling it inside startTransition gives a pending state until the new
 * server output is on screen.
 */
export function RefreshServerButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onClick={() => startTransition(() => router.refresh())} disabled={isPending}>
        Refresh with router.refresh()
      </Button>
      {isPending ? <Spinner label="Re-rendering on the server" /> : null}
    </div>
  );
}
