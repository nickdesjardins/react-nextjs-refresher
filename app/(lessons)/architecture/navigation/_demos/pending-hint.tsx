"use client";

import { useLinkStatus } from "next/link";
import { useEffect, useEffectEvent, useRef } from "react";
import { Spinner } from "@/components/ui/spinner";
import { cx } from "@/lib/cx";

/**
 * Pending indicator for the <Link> it is rendered inside
 * (/architecture/navigation#link-and-prefetching).
 *
 * useLinkStatus() only works in a descendant of <Link>, so this is its own
 * Client Component placed in the link's children. The hint is always
 * rendered at a fixed size and only its opacity changes, so the link never
 * shifts. The fade-in waits 100 ms, so fast navigations show nothing.
 *
 * Pending is skipped when the route was already prefetched. Prefetching
 * never runs in `next dev`, so you see the hint there more than in production.
 */
export function PendingHint({ onPendingChange }: { onPendingChange?: (pending: boolean) => void }) {
  const { pending } = useLinkStatus();
  const report = useEffectEvent((value: boolean) => onPendingChange?.(value));
  const previous = useRef(pending);

  useEffect(() => {
    // Report changes only: not the initial value, and not Strict Mode's second run.
    if (previous.current === pending) return;
    previous.current = pending;
    report(pending);
  }, [pending]);

  return (
    <span
      aria-hidden={!pending}
      className={cx(
        "inline-flex size-4 shrink-0 items-center justify-center transition-opacity",
        pending ? "opacity-100 delay-100" : "opacity-0",
      )}
    >
      <Spinner label={pending ? "Loading" : undefined} />
    </span>
  );
}
