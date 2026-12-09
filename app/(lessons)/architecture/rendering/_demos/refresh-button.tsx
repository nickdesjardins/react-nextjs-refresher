"use client";

import { useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

/**
 * Client leaf used by the static-shell, streaming and caching demos on
 * /architecture/rendering.
 *
 * router.refresh() asks the server to render the current route again and
 * merges the new RSC payload into the page. Client state (useState) and
 * scroll position survive. It does not invalidate server caches, which is
 * why cached values stay the same.
 *
 * The router applies the refresh in a transition. Calling it inside this
 * component's startTransition makes `isPending` stay true until the new
 * payload has been rendered, so the status line can say so. During that
 * transition React keeps content that's already on screen instead of showing
 * Suspense fallbacks again.
 */
export function RefreshButton({ children, pendingText }: { children: ReactNode; pendingText: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Button onClick={() => startTransition(() => router.refresh())}>{children}</Button>
      <p role="status" className="text-sm text-ink-3">
        {isPending ? pendingText : ""}
      </p>
    </div>
  );
}
