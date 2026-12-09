import { catchError, type ErrorInfo } from "next/error";
import { useEffect, useRef, useTransition } from "react";
import type { EventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";

/**
 * Errors demo: a component-level error boundary built with catchError().
 *
 * catchError(fallback) returns a component that wraps its children in an
 * error boundary. It must run as client code. This file has no "use client"
 * of its own because its only importer, report-panel.tsx, already has one,
 * and everything a "use client" file imports is client code. If a Server
 * Component ever imports the boundary directly, add the directive here.
 *
 * When a child throws while rendering, including a rejected promise read with
 * use(), the fallback replaces the children. It receives the wrapper's props
 * (minus children) and { error, retry, reset }:
 * - retry(): re-fetches the route from the server and re-renders the
 *   children inside a transition. A Server Component gets a new chance and a
 *   new promise.
 * - reset(): clears the error and re-renders the children with what they
 *   already have, without re-fetching. A rejected promise throws again.
 */

function ReportFallback(props: { log: EventLogStore }, { error, retry, reset }: ErrorInfo) {
  return <ReportErrorPanel error={error} retry={retry} reset={reset} log={props.log} />;
}

export const ReportBoundary = catchError(ReportFallback);

/** Text for any thrown value. In production, errors from the server carry a generic message and a digest. */
export function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function digestOf(error: unknown): string | null {
  return error instanceof Error && "digest" in error && error.digest !== undefined ? String(error.digest) : null;
}

export type ReportErrorPanelProps = {
  error: unknown;
  retry: () => void;
  reset: () => void;
  log: EventLogStore;
};

/**
 * The fallback UI. A separate component so it can use hooks, and so tests can
 * render it with a fake retry and reset. The copy doesn't depend on the error
 * message, which production replaces for errors that come from the server.
 */
export function ReportErrorPanel({ error, retry, reset, log }: ReportErrorPanelProps) {
  // retry() starts a transition. Starting it from this transition makes
  // isPending stay true until the re-rendered route commits.
  const [isPending, startTransition] = useTransition();
  const loggedError = useRef<unknown>(undefined);
  const digest = digestOf(error);

  useEffect(() => {
    // Strict Mode runs mount effects twice in development: log each error once.
    if (loggedError.current === error) return;
    loggedError.current = error;
    log.log(`catchError caught: ${describeError(error)}`, "warn");
  }, [error, log]);

  function handleRetry() {
    log.log("retry(): asking the server to render the route again");
    startTransition(() => retry());
  }

  function handleReset() {
    log.log("reset(): rendering the same children again, with the same rejected promise");
    reset();
  }

  return (
    <div className="grid gap-3 rounded-lg border border-danger/50 bg-danger-wash p-3" aria-busy={isPending}>
      <div role="alert">
        <p className="font-bold text-danger">The weekly report failed to load.</p>
        <p className="text-sm text-ink-2">
          Only this panel switched to its fallback. Everything outside the boundary still works.
        </p>
      </div>
      <p className="text-sm text-ink-2">
        Error message: <code className="inline-code">{describeError(error)}</code>
        {digest ? (
          <>
            {" "}
            Digest: <code className="inline-code">{digest}</code>
          </>
        ) : null}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={handleRetry} disabled={isPending}>
          {isPending ? "Trying again…" : "Try again"}
        </Button>
        <Button variant="ghost" onClick={handleReset} disabled={isPending}>
          Reset without re-fetching
        </Button>
      </div>
    </div>
  );
}
