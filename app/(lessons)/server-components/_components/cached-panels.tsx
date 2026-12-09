import { Suspense, type ReactNode } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { Boundary } from "@/components/lesson/boundary";
import { Badge } from "@/components/ui/badge";
import { getPopularPackages, getSignedInUser } from "../_lib/data";
import { formatCount, formatUtcTime } from "../_lib/format";
import { PanelSkeleton } from "./panel-skeleton";

/**
 * cached-components demo: a cached panel next to a request-time panel, both
 * Server Components (no browser code is involved).
 *
 * - PopularPackages is the same for every visitor, so it's cached with
 *   "use cache". The build's prerender fills the entry, its output joins the
 *   static shell, and it needs no <Suspense> boundary.
 * - AccountPanel depends on the request, so it renders again for every
 *   request and streams into its own <Suspense> boundary.
 *
 * Each panel prints the time its output was produced. The cached one keeps
 * its time across reloads; the request-time one changes on every request.
 * Times are formatted in UTC on the server, so they read the same wherever
 * the server runs.
 */
export function CachedVsRequestDemo() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Boundary kind="server" label="<PopularPackages> (use cache)">
        <PopularPackages />
      </Boundary>
      <Boundary kind="server" label="<AccountPanel> (request time)">
        <Suspense fallback={<PanelSkeleton label="Loading your account" lines={4} />}>
          <AccountPanel />
        </Suspense>
      </Boundary>
    </div>
  );
}

export async function PopularPackages() {
  "use cache";
  cacheLife("hours");
  cacheTag("server-components:popular");

  const packages = await getPopularPackages();
  // eslint-disable-next-line react-hooks/purity -- inside "use cache": read once, when the entry is filled, then cached with the output
  const generatedAt = Date.now();

  return (
    <PanelFrame title="Popular packages" badge={<Badge tone="success">Cached for hours</Badge>}>
      <ol aria-label="Popular packages by weekly downloads" className="grid gap-1.5">
        {packages.map((pkg) => (
          <li key={pkg.name} className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-mono text-ink">{pkg.name}</span>
            <span className="tabular-nums text-ink-2">{formatCount(pkg.weeklyDownloads)} a week</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-ink-3">
        Generated at <span className="font-semibold tabular-nums text-ink">{formatUtcTime(generatedAt)}</span>
      </p>
    </PanelFrame>
  );
}

export async function AccountPanel() {
  const user = await getSignedInUser();
  // eslint-disable-next-line react-hooks/purity -- after io() in the loader: runs at request time only, never in a prerender
  const renderedAt = Date.now();

  return (
    <PanelFrame title="Your account" badge={<Badge>Request time</Badge>}>
      <p className="text-sm text-ink-2">
        Signed in as <span className="font-semibold text-ink">{user.name}</span>, {user.plan}
      </p>
      <p className="mt-3 text-sm text-ink-3">
        Rendered at <span className="font-semibold tabular-nums text-ink">{formatUtcTime(renderedAt)}</span>
      </p>
    </PanelFrame>
  );
}

function PanelFrame({ title, badge, children }: { title: string; badge: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="h-full rounded-lg border border-rule bg-paper p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-ink">{title}</h4>
        {badge}
      </div>
      {children}
    </section>
  );
}
