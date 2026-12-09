"use client";

import { useCallback, useId, useState } from "react";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Switch } from "@/components/ui/switch";

/**
 * Live demo for /hooks#refs: a ref callback that returns a cleanup (React 19).
 * A Client Component: it observes a DOM element in the browser.
 *
 * React calls `measure` with the panel's DOM node when the panel mounts, and
 * calls the function `measure` returned when the panel goes away. Before
 * React 19 the callback was called again with `null` instead, and you had to
 * keep the observer somewhere to disconnect it.
 */
export function MeasurePanelDemo() {
  const [shown, setShown] = useState(true);
  const [widthPercent, setWidthPercent] = useState(100);
  const [width, setWidth] = useState<number | null>(null);
  const events = useEventLogStore();
  const sliderId = useId();

  // useCallback keeps the ref callback's identity stable. An inline arrow
  // would be a new function on every render, and React would run the cleanup
  // and call the new callback each time.
  const measure = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      const observer = new ResizeObserver(([entry]) => {
        // A browser callback, not render or an effect body: setting state is fine.
        setWidth(Math.round(entry.contentRect.width));
      });
      observer.observe(node);
      events.log("ref callback ran: ResizeObserver connected", "mount");
      return () => {
        observer.disconnect();
        events.log("ref cleanup ran: ResizeObserver disconnected", "cleanup");
      };
    },
    [events],
  );

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Switch label="Show the panel" checked={shown} onChange={(event) => setShown(event.target.checked)} />
        <div className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
          <label htmlFor={sliderId}>Panel width</label>
          <input
            id={sliderId}
            type="range"
            min={30}
            max={100}
            step={5}
            value={widthPercent}
            disabled={!shown}
            onChange={(event) => setWidthPercent(Number(event.target.value))}
            className="accent-current"
          />
          <span className="w-10 tabular-nums text-ink">{widthPercent}%</span>
        </div>
      </div>

      <div className="min-h-20">
        {shown ? (
          <div
            ref={measure}
            style={{ width: `${widthPercent}%` }}
            className="rounded-lg border border-dashed border-rule-strong bg-sunken px-4 py-5"
          >
            <p className="text-sm text-ink-2">
              Content width:{" "}
              <output aria-label="Content width" className="font-bold tabular-nums text-ink">
                {width === null ? "not measured yet" : `${width} px`}
              </output>
            </p>
          </div>
        ) : (
          <p className="text-sm text-ink-3">The panel is unmounted.</p>
        )}
      </div>

      <p className="text-sm text-ink-3">
        In development, Strict Mode runs an extra cleanup and callback right after the element mounts, and again when
        a hidden page is shown, so the log gets an extra disconnect and reconnect each time.
      </p>
      <EventLog store={events} title="Ref callback and cleanup" />
    </div>
  );
}
