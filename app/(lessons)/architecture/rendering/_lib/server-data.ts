/**
 * Server-side data for /architecture/rendering.
 *
 * `import "server-only"` turns any import from a Client Component into a
 * build error, so this module can never end up in the browser bundle.
 *
 * Two kinds of reads live here, one per lesson that needs data:
 * - getGreeting(): request-time. `await io()` keeps it out of the prerender.
 * - getSnapshot(): cached with "use cache", a lifetime and a tag. Its paired
 *   invalidation is updateTag() in ./actions.ts.
 */
import "server-only";
import { cacheLife, cacheTag, io } from "next/cache";
import { sleep } from "@/lib/sleep";
import { SNAPSHOT_FILL_MS, SNAPSHOT_TAG, type Greeting, type Snapshot } from "./rendering-types";

/**
 * Lesson 2 (the-boundary): the page calls this without `await` and passes the
 * pending promise to a Client Component, which reads it with use().
 *
 * During the prerender, io() never resolves, so the promise is still pending
 * and the client's Suspense fallback goes into the static shell. On a real
 * request it resolves right away. There is deliberately no fake delay: every
 * refresh on this page re-renders this value, and a slow promise would hold
 * back the other demos' refreshes.
 */
export async function getGreeting(): Promise<Greeting> {
  await io();
  return { text: "Hello from a Server Component", resolvedAt: new Date().toISOString() };
}

/**
 * Lesson 5 (caching): a cached read.
 *
 * - "use cache" caches the return value. The key is derived from this
 *   function and its (zero) arguments.
 * - cacheLife("hours"): stale 5 min, revalidate 1 hour, expire 1 day.
 * - cacheTag(): lets the expireSnapshot action invalidate it with updateTag().
 *
 * new Date() is allowed here: inside a cache scope the value is captured once,
 * when the entry is filled, and reused until the entry is invalidated.
 */
export async function getSnapshot(): Promise<Snapshot> {
  "use cache";
  cacheLife("hours");
  cacheTag(SNAPSHOT_TAG);

  // Stands in for a slow query. Only cache fills pay for it.
  await sleep(SNAPSHOT_FILL_MS);
  return { generatedAt: new Date().toISOString(), fillMs: SNAPSHOT_FILL_MS };
}
