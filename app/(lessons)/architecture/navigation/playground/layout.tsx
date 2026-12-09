import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Boundary } from "@/components/lesson/boundary";
import { ServerTime, ServerTimeFallback } from "../_components/server-time";
import { LayoutState } from "../_demos/layout-state";
import { PlaygroundEventLog, PlaygroundLogProvider } from "../_demos/playground-log";
import { RefreshButton } from "../_demos/refresh-button";
import { RouterHooksReadout, RouterHooksReadoutFallback } from "../_demos/router-hooks-readout";
import { SessionPanel, VisitRecorder } from "../_demos/session-panel";
import { TabNav, TabNavFallback } from "../_demos/tab-nav";
import { lessonHref } from "../_lib/playground";

const LAYOUT_TIME_LABEL = "Layout rendered on the server at";

/**
 * Layout for /architecture/navigation/playground and every page below it.
 *
 * A Server Component. It renders once when you enter the playground and is
 * not rendered again while you move between its pages: only the page below
 * it ({children}) changes. That's why the server time in the layout panel
 * stays the same across tab switches, and why the client state inside it
 * (counter, note, event log) survives them.
 *
 * Everything that reads the URL on the client (tabs, readout, visit
 * recorder) sits in its own <Suspense>, so the rest of the layout can be
 * prerendered even below the dynamic messages/[id] segment.
 */
export default function PlaygroundLayout({ children }: { children: ReactNode }) {
  return (
    <PlaygroundLogProvider>
      <Suspense fallback={null}>
        <VisitRecorder />
      </Suspense>

      {/* grid-cols-1 on every grid here: an implicit column would grow to its widest unbreakable content and widen narrow screens. */}
      <div className="grid grid-cols-1 gap-3 pb-6">
        <p className="text-sm">
          <Link href={lessonHref("persistent-layouts")} className="text-ink-2 underline underline-offset-4 hover:text-ink">
            Back to the navigation lessons
          </Link>
        </p>
        <h1 className="text-[clamp(1.9rem,4vw,2.6rem)] font-extrabold leading-tight tracking-[-0.02em] text-ink">
          Navigation playground
        </h1>
        <p className="max-w-[60ch] text-ink-2">
          One layout with several pages below it. The tabs, the layout panel, the hooks readout and the event log
          belong to the layout. The page panel holds the current page, and it is the only part replaced when you
          switch tabs. Parts of the layout that read the URL, like the tabs and the readout, update in place.
        </p>
        <SessionPanel compact />
      </div>

      <Boundary kind="client" label="<TabNav> (client)">
        <Suspense fallback={<TabNavFallback />}>
          <TabNav />
        </Suspense>
      </Boundary>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-label="Layout panel" className="grid grid-cols-1 content-start gap-4 rounded-xl border border-rule bg-surface p-4">
          <div>
            <h2 className="text-lg font-bold text-ink">The layout</h2>
            <p className="text-sm text-ink-3">playground/layout.tsx stays mounted while you switch tabs.</p>
          </div>
          <Boundary kind="server" label="<ServerTime> (server)">
            <Suspense fallback={<ServerTimeFallback label={LAYOUT_TIME_LABEL} />}>
              <ServerTime label={LAYOUT_TIME_LABEL} />
            </Suspense>
          </Boundary>
          <Boundary kind="client" label="<LayoutState> (client)">
            <LayoutState />
          </Boundary>
          <Boundary kind="client" label="<RefreshButton> (client)">
            <RefreshButton />
          </Boundary>
        </section>

        <section aria-label="Page panel" className="grid grid-cols-1 content-start gap-4 rounded-xl border border-rule bg-surface p-4">
          {children}
        </section>
      </div>

      <section aria-label="Router hooks readout" className="mt-6 grid grid-cols-1 gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink">The URL, as the router hooks see it from the layout</h2>
          <p className="text-sm text-ink-3">
            Called from a Client Component in the layout, so the segment hooks report the pages below it.
          </p>
        </div>
        <Boundary kind="client" label="<RouterHooksReadout> (client)">
          <Suspense fallback={<RouterHooksReadoutFallback />}>
            <RouterHooksReadout />
          </Suspense>
        </Boundary>
      </section>

      <div className="mt-6">
        <PlaygroundEventLog />
      </div>
    </PlaygroundLogProvider>
  );
}
