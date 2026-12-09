/**
 * Server Components for /architecture#pages-router-map: getStaticProps and
 * getServerSideProps, rebuilt with Cache Components.
 *
 * - readCachedTime() is "use cache" with cacheLife("max"): computed once and
 *   reused by every request until it revalidates (in the background, after
 *   30 days for "max"), the closest thing to getStaticProps. During next
 *   build it runs while the static shell is prerendered.
 * - readRequestTime() awaits io() first, so it runs for each request, the
 *   closest thing to getServerSideProps. io() never resolves while the page is
 *   prerendered, so its component sits inside <Suspense>: the fallback ships
 *   in the static shell and the time streams in when a request arrives.
 *
 * The clock reads live in plain async functions rather than in components:
 * render stays pure, and each read sits where Cache Components expects it
 * (inside "use cache", or after io()).
 *
 * No "use client": none of this code reaches the browser.
 */
import { Suspense } from "react";
import { cacheLife, io } from "next/cache";
import { Boundary } from "@/components/lesson/boundary";
import { sleep } from "@/lib/sleep";

/** Like getStaticProps: runs once, then requests reuse the result until it revalidates. */
async function readCachedTime(): Promise<string> {
  "use cache";
  cacheLife("max");
  return new Date().toISOString();
}

/** Like getServerSideProps: runs for every request. */
async function readRequestTime(): Promise<string> {
  await io(); // everything below runs at request time, never during prerendering
  await sleep(700); // fake latency, so you can see this panel stream in
  return new Date().toISOString();
}

function formatTime(iso: string): string {
  return `${iso.slice(0, 19).replace("T", " ")} UTC`;
}

async function CachedTime() {
  const renderedAt = await readCachedTime();
  return (
    <p className="text-ink">
      Rendered at <time dateTime={renderedAt} className="font-mono font-bold">{formatTime(renderedAt)}</time>
    </p>
  );
}

async function RequestTime() {
  const renderedAt = await readRequestTime();
  return (
    <p className="text-ink">
      Rendered at <time dateTime={renderedAt} className="font-mono font-bold">{formatTime(renderedAt)}</time>
    </p>
  );
}

export function RenderTimePanels() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Boundary kind="server" label="<CachedTime>" className="rounded-lg border border-rule bg-paper p-4">
        <p className="text-sm font-bold text-ink">Cached with use cache</p>
        <p className="mb-2 text-sm text-ink-3">The getStaticProps role: computed once, then reused until it revalidates.</p>
        <CachedTime />
      </Boundary>
      <Boundary kind="server" label="<RequestTime> in <Suspense>" className="rounded-lg border border-rule bg-paper p-4">
        <p className="text-sm font-bold text-ink">Rendered for each request</p>
        <p className="mb-2 text-sm text-ink-3">The getServerSideProps role: runs again on every request.</p>
        <Suspense fallback={<p className="text-ink-3">Waiting for this request’s render…</p>}>
          <RequestTime />
        </Suspense>
      </Boundary>
    </div>
  );
}
