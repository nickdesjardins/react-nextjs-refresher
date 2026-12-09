import { io } from "next/cache";

/**
 * A request-time timestamp, rendered by a Server Component.
 *
 * `await io()` marks everything after it as request-time work, so this
 * component is left out of the prerendered shell and must sit inside
 * <Suspense>. Each server render prints a new time, which makes it a cheap
 * way to see when Next re-renders a segment on the server.
 */
export async function ServerTime({ label }: { label: string }) {
  await io();
  // Safe here: this line runs at request time, after io(), inside <Suspense>.
  const now = new Date();
  const iso = now.toISOString();

  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-ink-2">
      <span>{label}</span>
      <time dateTime={iso} className="font-mono font-semibold tabular-nums text-server">
        {iso.slice(11, 23)} UTC
      </time>
    </p>
  );
}

/** Same footprint as <ServerTime>, for its Suspense fallback. */
export function ServerTimeFallback({ label }: { label: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-ink-2">
      <span>{label}</span>
      <span className="font-mono text-ink-3">rendering…</span>
    </p>
  );
}
