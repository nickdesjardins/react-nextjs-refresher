"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { startTransition, useEffect, useOptimistic, useRef, useState, type ReactNode } from "react";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Boundary } from "@/components/lesson/boundary";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { tabHref } from "../_lib/playground";
import { buildHref, parseStep } from "../_lib/search-params";

/**
 * Every useRouter() method on one panel
 * (/architecture/navigation#imperative-navigation).
 *
 * - push and replace write ?step=N+1. Both are client navigations that
 *   re-render this page's Server Components, so the server time changes.
 * - back and forward walk the browser history.
 * - refresh re-renders the Server Components without changing the URL.
 * - prefetch only does something in a production build.
 *
 * The client counter survives all of them: none of these unmounts the page.
 * useSearchParams() reads the step, so the lesson wraps this in <Suspense>.
 */
export function RouterLab({ serverTime }: { serverTime: ReactNode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = parseStep(searchParams.get("step"));
  const [clicks, setClicks] = useState(0);
  const [isPending, setIsPending] = useOptimistic(false);
  const events = useEventLogStore();
  const loggedStep = useRef<number | null>(null);

  useEffect(() => {
    // Log each new step once: not again when Strict Mode re-runs the effect,
    // nor when the page is shown again after being hidden.
    if (loggedStep.current === step) return;
    loggedStep.current = step;
    events.log(`The URL has step ${step}. history.length is ${window.history.length}.`, "success");
  }, [events, step]);

  const nextHref = (): string =>
    buildHref(window.location.pathname, window.location.search, { step: String(step + 1) });

  function push() {
    events.log(`router.push() to step ${step + 1}: adds a history entry`);
    startTransition(() => {
      setIsPending(true);
      router.push(nextHref(), { scroll: false });
    });
  }

  function replace() {
    events.log(`router.replace() to step ${step + 1}: overwrites the current entry`);
    startTransition(() => {
      setIsPending(true);
      router.replace(nextHref(), { scroll: false });
    });
  }

  function back() {
    events.log("router.back(): same as the browser’s Back button");
    router.back();
  }

  function forward() {
    events.log("router.forward(): same as the browser’s Forward button");
    router.forward();
  }

  function refresh() {
    events.log("router.refresh(): same URL, fresh Server Component render");
    startTransition(() => {
      setIsPending(true);
      router.refresh();
    });
  }

  function prefetch() {
    router.prefetch(tabHref("archive"));
    events.log(
      "router.prefetch() for the Archive tab. Prefetching only runs in production builds, so next dev requests nothing.",
      "warn",
    );
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Boundary kind="server" label="<ServerTime> (server)" className="rounded-lg border border-rule bg-paper p-3">
          {serverTime}
        </Boundary>
        <Boundary kind="client" label="<RouterLab> (client)" className="grid gap-2 rounded-lg border border-rule bg-paper p-3">
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-ink-2">
            <span>Step read from the URL</span>
            <output aria-label="Step from the URL" className="font-mono font-semibold tabular-nums text-client-ink">
              {step}
            </output>
          </p>
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
            <span>Client counter</span>
            <output aria-label="Client counter" className="font-mono font-semibold tabular-nums text-client-ink">
              {clicks}
            </output>
            <Button size="sm" variant="ghost" onClick={() => setClicks((c) => c + 1)}>
              Add one
            </Button>
          </div>
        </Boundary>
      </div>

      <div role="group" aria-label="useRouter methods" className="flex flex-wrap gap-2">
        <Button className="font-mono" onClick={push} disabled={isPending}>
          {`router.push("?step=${step + 1}")`}
        </Button>
        <Button className="font-mono" onClick={replace} disabled={isPending}>
          {`router.replace("?step=${step + 1}")`}
        </Button>
        <Button className="font-mono" onClick={back}>
          router.back()
        </Button>
        <Button className="font-mono" onClick={forward}>
          router.forward()
        </Button>
        <Button className="font-mono" onClick={refresh} disabled={isPending}>
          router.refresh()
        </Button>
        <Button className="font-mono" variant="ghost" onClick={prefetch}>
          {'router.prefetch("…/archive")'}
        </Button>
      </div>

      <p role="status" className="flex min-h-5 items-center gap-2 text-sm text-ink-3">
        {isPending ? (
          <>
            <Spinner />
            Waiting for the server render
          </>
        ) : null}
      </p>

      <EventLog store={events} title="What the router did" emptyText="Press a button. Each call is logged here." />
    </div>
  );
}

/** Suspense fallback with roughly the lab's height. */
export function RouterLabFallback() {
  return (
    <div className="grid min-h-72 place-items-center rounded-lg border border-dashed border-rule bg-paper p-6 text-sm text-ink-3">
      Reading the URL…
    </div>
  );
}
