"use client";

import { useState, useTransition } from "react";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  incrementOnly,
  incrementWithRefresh,
  incrementWithRevalidatePath,
  incrementWithRevalidateTag,
  incrementWithUpdateTag,
  resetCounter,
} from "../_lib/actions";

/**
 * Client island for /actions#revalidation.
 *
 * Every button runs the same write (add 1 to the server counter) and then a
 * different way of showing fresh data. The actions return the new value, so
 * the log shows what the server holds even when the views above don't change.
 */
const CALLS = [
  { label: "Add 1 with updateTag", call: "updateTag", action: incrementWithUpdateTag },
  { label: "Add 1 with refresh", call: "refresh", action: incrementWithRefresh },
  { label: "Add 1 with revalidateTag", call: "revalidateTag(…, \"max\")", action: incrementWithRevalidateTag },
  { label: "Add 1 with revalidatePath", call: "revalidatePath", action: incrementWithRevalidatePath },
  { label: "Add 1 without revalidating", call: "no revalidation", action: incrementOnly },
] as const;

export function RevalidationControls() {
  const [isPending, startTransition] = useTransition();
  const [running, setRunning] = useState("");
  const events = useEventLogStore();

  function run(label: string, call: string, action: () => Promise<number>) {
    setRunning(label);
    startTransition(async () => {
      const value = await action();
      events.log(`${call}: the server counter is now ${value}`, "success");
    });
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {CALLS.map(({ label, call, action }) => (
          <Button key={label} size="sm" disabled={isPending} onClick={() => run(label, call, action)}>
            {label}
          </Button>
        ))}
        <Button size="sm" variant="ghost" disabled={isPending} onClick={() => run("Reset to 0", "reset with updateTag", resetCounter)}>
          Reset to 0
        </Button>
      </div>
      <p aria-live="polite" className="min-h-6 text-sm text-ink-2">
        {isPending ? (
          <span className="inline-flex items-center gap-2">
            <Spinner /> Running “{running}”…
          </span>
        ) : null}
      </p>
      <EventLog store={events} title="What each action returned" />
    </div>
  );
}
