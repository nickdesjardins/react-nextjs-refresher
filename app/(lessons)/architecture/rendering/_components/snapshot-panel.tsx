import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import { Badge } from "@/components/ui/badge";
import { getSnapshot } from "../_lib/server-data";
import { SNAPSHOT_TAG, utcTime } from "../_lib/rendering-types";

/**
 * Server Components for /architecture/rendering#caching.
 *
 * Two values side by side:
 * - <SnapshotValue> awaits getSnapshot(), a "use cache" function with a
 *   lifetime and a tag. It needs no Suspense: the entry is filled during the
 *   prerender, so its output is part of the static shell.
 * - <RequestTime> is uncached. After `await io()` it runs per request, so it
 *   sits inside <Suspense> and streams in.
 */
export function SnapshotDemo() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card title="Cached snapshot" detail={`"use cache", cacheLife("hours"), cacheTag("${SNAPSHOT_TAG}")`}>
        <SnapshotValue />
      </Card>
      <Card title="Request-time value" detail="Uncached: rendered after await io() on every request">
        {/* The fallback is part of the shell, so it must be deterministic. */}
        <Suspense fallback={<p className="text-ink-3">Waiting for this request…</p>}>
          <RequestTime />
        </Suspense>
      </Card>
    </div>
  );
}

function Card({ title, detail, children }: { title: string; detail: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid content-start gap-2 rounded-lg border border-rule bg-paper p-4">
      <h4 className="font-semibold text-ink">{title}</h4>
      {children}
      <p className="font-mono text-xs leading-relaxed text-ink-3">{detail}</p>
    </section>
  );
}

async function SnapshotValue() {
  const snapshot = await getSnapshot();
  return (
    <p className="flex flex-wrap items-center gap-2">
      <time dateTime={snapshot.generatedAt} className="font-mono text-lg text-ink">
        {utcTime(snapshot.generatedAt)}
      </time>
      <Badge>cached</Badge>
    </p>
  );
}

async function RequestTime() {
  await io();

  const renderedAt = new Date().toISOString();
  return (
    <p className="flex flex-wrap items-center gap-2">
      <time dateTime={renderedAt} className="font-mono text-lg text-ink">
        {utcTime(renderedAt)}
      </time>
      <Badge>request time</Badge>
    </p>
  );
}
