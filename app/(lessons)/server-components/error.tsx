"use client"; // Error boundaries must be Client Components.

import { Button } from "@/components/ui/button";

/**
 * Route-level error boundary for /server-components.
 *
 * error.tsx wraps this segment's page in an error boundary. If anything in
 * the page throws while rendering and no closer boundary (such as the
 * catchError boundary in the errors lesson) catches it, this replaces the
 * page. The lessons layout above it, with the sidebar, stays.
 *
 * Props: `error` is whatever was thrown (narrow it before reading .message);
 * `retry()` re-fetches and re-renders the segment. `reset()` also exists but
 * doesn't re-fetch, so it can't recover from a Server Component error.
 * Like every part of the shell, this file must render deterministically.
 */
export default function ServerComponentsError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error && error.digest !== undefined ? String(error.digest) : null;

  return (
    <div className="mt-10 grid max-w-[68ch] gap-4 rounded-xl border border-danger/50 bg-danger-wash p-6">
      <div role="alert">
        <h1 className="text-2xl font-bold text-ink">This page failed to render</h1>
        <p className="mt-2 text-ink-2">
          Something on the Server Components page threw while rendering. Trying again asks the server for a fresh
          render of this page.
        </p>
      </div>
      {digest ? (
        <p className="text-sm text-ink-2">
          Error digest, to match against the server logs: <code className="inline-code">{digest}</code>
        </p>
      ) : null}
      <div>
        <Button variant="primary" onClick={() => retry()}>
          Try again
        </Button>
      </div>
    </div>
  );
}
