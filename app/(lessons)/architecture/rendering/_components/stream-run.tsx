import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import { Badge } from "@/components/ui/badge";
import { cx } from "@/lib/cx";
import { sleep } from "@/lib/sleep";
import { STREAM_PANELS, formatDelay, type StreamPanel } from "../_lib/rendering-types";

const GRID = "grid gap-3 md:grid-cols-3";

/**
 * Server Components for /architecture/rendering#streaming.
 *
 * The tree:
 *   <Suspense fallback={three skeletons}>    the static shell holds this fallback
 *     <StreamRun>                             request time: await io(), then a fresh key
 *       <div key={startedAt}>
 *         <Suspense fallback={skeleton}> <SlowPanel 0.5 s /> </Suspense>
 *         <Suspense fallback={skeleton}> <SlowPanel 1.5 s /> </Suspense>
 *         <Suspense fallback={skeleton}> <SlowPanel 2.5 s /> </Suspense>
 *
 * Why the key: router.refresh(), and a Server Action that re-renders the
 * route, apply the new payload in a transition. During a transition React
 * keeps content that's already on screen instead of showing fallbacks again.
 * A key that changes on every request turns the three boundaries into new
 * boundaries, so their skeletons show and the panels stream in again.
 *
 * It also stops the slow panels from holding back the other demos on this
 * page: a transition waits only for boundaries that are already showing
 * content, and these three are always new.
 */
export function StreamingPanels() {
  return (
    <Suspense
      fallback={
        <div className={GRID}>
          {STREAM_PANELS.map((panel) => (
            <PanelSkeleton key={panel.id} panel={panel} />
          ))}
        </div>
      }
    >
      <StreamRun />
    </Suspense>
  );
}

async function StreamRun() {
  await io();
  // eslint-disable-next-line react-hooks/purity -- request time only: io() above keeps this out of the prerender
  const startedAt = Date.now();

  return (
    <div key={startedAt} className={GRID}>
      {STREAM_PANELS.map((panel) => (
        <Suspense key={panel.id} fallback={<PanelSkeleton panel={panel} />}>
          <SlowPanel panel={panel} startedAt={startedAt} />
        </Suspense>
      ))}
    </div>
  );
}

/** The three panels start together, so they run in parallel, not one after another. */
async function SlowPanel({ panel, startedAt }: { panel: StreamPanel; startedAt: number }) {
  await io();
  await sleep(panel.delayMs); // stands in for a slow query
  // eslint-disable-next-line react-hooks/purity -- request time only: after io()
  const readyAfterMs = Date.now() - startedAt;

  return (
    <PanelFrame label={panel.label} state={<Badge tone="success">streamed</Badge>}>
      <p className="text-ink">Ready on the server after {readyAfterMs} ms.</p>
      <p className="text-ink-3">Its fake query takes {formatDelay(panel.delayMs)}.</p>
    </PanelFrame>
  );
}

/**
 * Same frame and minimum height as the finished panel (and on wide screens
 * the three share one grid row), so the page doesn't jump when the content
 * swaps in.
 */
function PanelSkeleton({ panel }: { panel: StreamPanel }) {
  return (
    <PanelFrame label={panel.label} state={<Badge>waiting</Badge>} busy>
      <p className="text-ink-3">Waiting for a {formatDelay(panel.delayMs)} query on the server…</p>
      <div aria-hidden="true" className="h-3 w-2/3 rounded bg-rule" />
    </PanelFrame>
  );
}

function PanelFrame({
  label,
  state,
  busy = false,
  children,
}: {
  label: string;
  state: ReactNode;
  busy?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      aria-busy={busy}
      className={cx(
        "grid min-h-32 content-start gap-2 rounded-lg border p-4",
        busy ? "border-dashed border-rule-strong bg-sunken" : "border-rule bg-paper",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-ink">{label}</h4>
        {state}
      </div>
      <div className="grid gap-1 text-sm">{children}</div>
    </section>
  );
}
