import { getReleases } from "../_lib/data";
import { formatDay } from "../_lib/format";

/**
 * Async Server Component: it awaits its data, then returns JSX.
 *
 * No "use client", no state, no effect and no loading flag: the component
 * doesn't render until the query has returned. getReleases() starts with
 * `await io()`, so this is request-time work, and the lesson wraps it in
 * <Suspense> so the rest of the page doesn't wait for it.
 *
 * This file never reaches the browser. The browser receives its rendered
 * output, not its code.
 */
export async function ReleaseList() {
  const releases = await getReleases();

  return (
    <ol aria-label="Latest releases" className="grid gap-3">
      {releases.map((release) => (
        <li key={release.version} className="rounded-lg border border-rule bg-paper p-3">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono font-bold text-ink">{release.version}</span>
            <span className="font-semibold text-ink">{release.title}</span>
            <time dateTime={release.date} className="text-sm text-ink-3">
              {formatDay(release.date)}
            </time>
          </p>
          <p className="mt-1 text-sm text-ink-2">{release.notes}</p>
        </li>
      ))}
    </ol>
  );
}
