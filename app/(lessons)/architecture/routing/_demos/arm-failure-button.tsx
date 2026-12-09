"use client";

import { useLayoutEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { armFailingPostAction } from "../_lib/actions";

/**
 * Arms the "fails once" post so its next request throws, letting you replay
 * the error.tsx demo as often as you like.
 *
 * A Client Component: it calls a Server Action from a click handler inside a
 * transition, which gives it a pending state, and shows the result.
 */
export function ArmFailureButton() {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Next.js keeps this page mounted but hidden after you navigate away. By the
  // time you come back, a request may have used the switch, so "Armed" would
  // be stale. The layout effect cleanup runs when the page is hidden.
  useLayoutEffect(() => {
    return () => setMessage(null);
  }, []);

  function arm() {
    startTransition(async () => {
      const result = await armFailingPostAction();
      // State updates after an await need their own transition.
      startTransition(() => setMessage(result.message));
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm" onClick={arm} disabled={isPending}>
        Make the next request fail
      </Button>
      <output className="text-sm text-ink-2">{isPending ? "Arming the post…" : message}</output>
    </div>
  );
}
