"use client";

import { useEffect, useRef, useState, useTransition, type MouseEvent } from "react";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cx } from "@/lib/cx";
import { ROUNDS_PER_ROW, SLOW_ROWS } from "../_lib/busy-work";
import { now, since } from "../_lib/clock";
import { SlowChangelog, type Workload } from "./slow-changelog";

type TabId = "overview" | "changelog" | "settings";

const TABS: readonly { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "changelog", label: "Changelog (slow)" },
  { id: "settings", label: "Settings" },
];

const LABEL: Record<TabId, string> = { overview: "Overview", changelog: "Changelog (slow)", settings: "Settings" };

/** The race button's second click comes this soon: faster than the changelog renders. */
const RACE_DELAY_MS = 20;

/**
 * Live demo for /concurrent#use-transition.
 *
 * One click makes two updates:
 * - `selected` (the highlighted button) is always urgent.
 * - `shown` (the panel) goes inside startTransition when the switch is on.
 *   React then renders the slow changelog in the background, keeps the old
 *   panel on screen meanwhile (isPending is true), and drops that work if
 *   another click arrives first.
 * With the switch off, both updates are urgent, and the click can't paint
 * until the whole changelog has rendered.
 *
 * The timeline logs from event handlers and effects, never during render.
 */
export function TransitionTabs({ rows = SLOW_ROWS, rounds = ROUNDS_PER_ROW }: Partial<Workload>) {
  const [withTransition, setWithTransition] = useState(true);
  const [selected, setSelected] = useState<TabId>("overview");
  const [shown, setShown] = useState<TabId>("overview");
  const [isPending, startTransition] = useTransition();
  const events = useEventLogStore();
  const clickedAt = useRef(0);
  const raceTimer = useRef<number | undefined>(undefined);

  function selectTab(next: TabId) {
    clickedAt.current = now();
    setSelected(next); // urgent: the button highlights in this frame
    if (withTransition) {
      startTransition(() => {
        setShown(next); // can wait: React renders the panel in the background
      });
    } else {
      setShown(next); // urgent too: the click waits for the whole panel
    }
  }

  function handleTabClick(next: TabId, event: MouseEvent<HTMLButtonElement>) {
    const waited = inputDelay(event.timeStamp);
    if (waited !== null && waited >= 50) {
      events.log(`Clicked “${LABEL[next]}”. The click waited ${waited} ms for the main thread`, "warn");
    } else {
      events.log(`Clicked “${LABEL[next]}”`);
    }
    selectTab(next);
  }

  function race() {
    const start = now();
    events.log(`Race: clicked “${LABEL.changelog}”`);
    selectTab("changelog");
    window.clearTimeout(raceTimer.current);
    raceTimer.current = window.setTimeout(() => {
      const late = since(start);
      events.log(
        `Race: the timer for ${RACE_DELAY_MS} ms fired after ${late} ms and clicked “${LABEL.settings}”`,
        late > RACE_DELAY_MS + 30 ? "warn" : "info",
      );
      selectTab("settings");
    }, RACE_DELAY_MS);
  }

  // Cancel a pending race click when the demo unmounts or the page is hidden.
  useEffect(() => {
    const timer = raceTimer;
    return () => window.clearTimeout(timer.current);
  }, []);

  // Log each update when it reaches the screen. The refs skip the first run,
  // and Strict Mode's repeat of it, so only real changes are logged.
  const loggedSelected = useRef(selected);
  useEffect(() => {
    if (loggedSelected.current === selected) return;
    loggedSelected.current = selected;
    events.log(`“${LABEL[selected]}” highlighted, ${since(clickedAt.current)} ms after the click`);
  }, [selected, events]);

  const loggedShown = useRef(shown);
  useEffect(() => {
    if (loggedShown.current === shown) return;
    loggedShown.current = shown;
    events.log(`“${LABEL[shown]}” panel on screen, ${since(clickedAt.current)} ms after the click`, "success");
  }, [shown, events]);

  return (
    <div className="grid gap-4">
      <Switch
        label="Wrap the panel update in startTransition"
        checked={withTransition}
        onChange={(event) => setWithTransition(event.target.checked)}
      />

      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Tabs" className="inline-flex flex-wrap gap-1 rounded-lg border border-rule bg-surface p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={selected === tab.id}
              onClick={(event) => handleTabClick(tab.id, event)}
              className={cx(
                "rounded-md px-3 py-1.5 text-sm font-bold transition-colors",
                selected === tab.id ? "bg-ink text-paper" : "text-ink-2 hover:bg-sunken hover:text-ink",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <Button size="sm" variant="ghost" onClick={race}>
          Open the changelog, then Settings {RACE_DELAY_MS} ms later
        </Button>
      </div>

      <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
        <code className="inline-code">isPending</code>
        <output aria-label="isPending" className="font-mono font-bold text-ink">
          {String(isPending)}
        </output>
        {isPending ? <Badge>The panel below is stale</Badge> : null}
      </p>

      <div
        aria-busy={isPending}
        className={cx(
          "min-h-40 rounded-lg border border-rule bg-surface p-4 transition-opacity",
          isPending && "opacity-50",
        )}
      >
        <Panel tab={shown} rows={rows} rounds={rounds} />
      </div>

      <EventLog store={events} title="Timeline" emptyText="Click a tab to start the timeline." />
    </div>
  );
}

function Panel({ tab, rows, rounds }: { tab: TabId } & Workload) {
  switch (tab) {
    case "overview":
      return (
        <div className="grid gap-2 text-sm text-ink-2">
          <p className="font-bold text-ink">Overview</p>
          <p>A cheap panel. It renders in well under a millisecond.</p>
        </div>
      );
    case "changelog":
      return (
        <div className="grid gap-2">
          <p className="text-sm font-bold text-ink">Changelog</p>
          <SlowChangelog rows={rows} rounds={rounds} />
        </div>
      );
    case "settings":
      return (
        <div className="grid gap-2 text-sm text-ink-2">
          <p className="font-bold text-ink">Settings</p>
          <p>Another cheap panel. Leave the changelog for this one while it’s still rendering.</p>
        </div>
      );
  }
}

/**
 * How long a click waited before its handler ran: the browser stamps the
 * event when the input happens. Returns null when the stamp isn't usable
 * (jsdom, for example, uses a different clock).
 */
function inputDelay(timeStamp: number): number | null {
  const waited = now() - timeStamp;
  return waited >= 0 && waited < 10_000 ? Math.round(waited) : null;
}
