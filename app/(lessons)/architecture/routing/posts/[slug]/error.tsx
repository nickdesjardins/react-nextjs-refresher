"use client";

/**
 * error.tsx for /architecture/routing/posts/[slug]: this segment's error boundary.
 *
 * Next.js wraps the segment's loading.tsx, not-found.tsx and page.tsx in a
 * React error boundary and renders this component when they throw. Like every
 * error boundary it must be a Client Component. It does not catch errors from
 * a layout.tsx in the same folder: those go to the parent segment's error.tsx.
 *
 * Props: `error` (typed unknown, so narrow it), `retry()` (fetch and render
 * the segment again) and `reset()` (clear the error without fetching).
 * "Try again" uses retry(): the failure happened on the server, so
 * re-rendering the payload that already failed would fail again.
 */
import { Boundary } from "@/components/lesson/boundary";
import { Code } from "@/components/lesson/code";
import { Button } from "@/components/ui/button";
import { BackLink } from "../../_components/back-link";

export default function PostError({ error, retry }: { error: unknown; retry: () => void }) {
  const message = error instanceof Error ? error.message : String(error);
  // Errors from Server Components carry a digest that matches the server log entry.
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  return (
    <Boundary kind="client" label="posts/[slug]/error.tsx (client)">
      <div className="grid gap-6">
        <BackLink href="/architecture/routing#loading-and-errors">Back to the loading and errors lesson</BackLink>

        <header>
          <p className="font-mono text-sm text-ink-3">posts/[slug]/error.tsx</p>
          <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.6rem)] font-extrabold leading-tight tracking-[-0.02em] text-ink">
            This post failed to render
          </h1>
        </header>

        <div role="alert" className="max-w-[60ch] rounded-lg border border-danger/50 bg-danger-wash px-4 py-3">
          <p className="font-semibold text-danger">{message}</p>
          {digest ? <p className="mt-1 font-mono text-xs text-ink-2">digest: {digest}</p> : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => retry()}>
            Try again
          </Button>
          <span className="text-sm text-ink-3">
            Calls <Code>retry()</Code>, which renders the page again on the server.
          </span>
        </div>

        <div className="prose-lesson">
          <p>
            The page threw while rendering on the server. Next.js caught the error with the closest{" "}
            <Code>error.tsx</Code> and rendered it in place of the page, inside the same layouts: the sidebar and
            header never went away.
          </p>
          <p>
            In development you see the original message. A production build, like the hosted site, replaces the
            message of a server error with a generic one and keeps the <Code>digest</Code>, so details from the server
            don’t leak to the browser. React’s production bundle shortens even that generic message to “Minified React
            error #441”, and the react.dev address in it gives the full text.
          </p>
        </div>
      </div>
    </Boundary>
  );
}
