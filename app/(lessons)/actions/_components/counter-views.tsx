import { Suspense, type ReactNode } from "react";
import { Boundary } from "@/components/lesson/boundary";
import { Badge } from "@/components/ui/badge";
import { getCachedCount, readCountNow } from "../_lib/store";

/**
 * Server Components for /actions#revalidation: the same server counter, read
 * two ways.
 *
 * - <CachedCount> reads through "use cache" + cacheTag("actions:counter").
 *   It is prerendered into the static shell and needs no Suspense.
 * - <LiveCount> calls io() first, so it renders at request time inside a
 *   Suspense boundary, and every render of the page reads the current value.
 */
export function CounterViews() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Boundary kind="server" label="<CachedCount> (use cache)">
        <CachedCount />
      </Boundary>
      <Boundary kind="server" label="<LiveCount> (request time)">
        <Suspense fallback={<CountPanel title="Request-time read" badge={<Badge>Loading</Badge>} value={null} />}>
          <LiveCount />
        </Suspense>
      </Boundary>
    </div>
  );
}

async function CachedCount() {
  const count = await getCachedCount();
  return <CountPanel title="Cached read" badge={<Badge tone="server">use cache</Badge>} value={count} />;
}

async function LiveCount() {
  const count = await readCountNow();
  return <CountPanel title="Request-time read" badge={<Badge tone="server">io() in Suspense</Badge>} value={count} />;
}

function CountPanel({ title, badge, value }: { title: string; badge: ReactNode; value: number | null }) {
  return (
    <div className="rounded-lg border border-rule bg-paper px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-ink">{title}</p>
        {badge}
      </div>
      <output aria-label={title} className="mt-1 block text-4xl font-extrabold tabular-nums text-ink">
        {value ?? "…"}
      </output>
    </div>
  );
}
