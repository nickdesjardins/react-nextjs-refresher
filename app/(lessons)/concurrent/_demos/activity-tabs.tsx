"use client";

import { Activity, useEffect, useId, useState } from "react";
import { EventLog, useEventLogStore, type EventLogStore } from "@/components/demo/event-log";
import { Textarea } from "@/components/ui/input";
import { ChoiceGroup, type Choice } from "./choice-group";

type Strategy = "conditional" | "css" | "activity";
type Tab = "compose" | "inbox";

const STRATEGIES: readonly Choice<Strategy>[] = [
  { value: "conditional", label: "Conditional rendering" },
  { value: "css", label: "CSS hidden" },
  { value: "activity", label: "Activity" },
];

const TABS: readonly Choice<Tab>[] = [
  { value: "compose", label: "Compose" },
  { value: "inbox", label: "Inbox" },
];

/** How often the inbox checks for mail while its effect is running. */
export const POLL_INTERVAL_MS = 2000;

/**
 * Live demo for /concurrent#activity: the same two tabs, hidden three ways.
 *
 * Changing the approach remounts <TabArea> through its key, which gives it
 * fresh state and a fresh timeline. The old tree's cleanup lines go to the
 * old timeline, which unmounts with it.
 */
export function ActivityTabs() {
  const [strategy, setStrategy] = useState<Strategy>("activity");

  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        <p className="text-sm font-semibold text-ink">How the hidden tab is kept</p>
        <ChoiceGroup label="How the hidden tab is kept" choices={STRATEGIES} value={strategy} onChange={setStrategy} />
        <p className="text-sm text-ink-3">Changing the approach starts the demo over.</p>
      </div>
      <TabArea key={strategy} strategy={strategy} />
    </div>
  );
}

function TabArea({ strategy }: { strategy: Strategy }) {
  const [tab, setTab] = useState<Tab>("compose");
  const events = useEventLogStore();
  const compose = <Compose events={events} />;
  const inbox = <Inbox events={events} />;

  return (
    <div className="grid gap-4">
      <ChoiceGroup label="Tabs" choices={TABS} value={tab} onChange={setTab} />

      <div className="rounded-lg border border-rule bg-surface p-4">
        {strategy === "conditional" ? (tab === "compose" ? compose : inbox) : null}

        {strategy === "css" ? (
          <>
            <div hidden={tab !== "compose"}>{compose}</div>
            <div hidden={tab !== "inbox"}>{inbox}</div>
          </>
        ) : null}

        {strategy === "activity" ? (
          <>
            <Activity mode={tab === "compose" ? "visible" : "hidden"}>{compose}</Activity>
            <Activity mode={tab === "inbox" ? "visible" : "hidden"}>{inbox}</Activity>
          </>
        ) : null}
      </div>

      <div className="grid gap-1.5">
        <EventLog store={events} title="Effect timeline" emptyText="No effects have run yet." />
        <p className="text-sm text-ink-3">
          In development, Strict Mode runs one extra cleanup and setup each time a panel mounts or Activity shows
          it, so you’ll see an extra pair of lines then.
        </p>
      </div>
    </div>
  );
}

function Compose({ events }: { events: EventLogStore }) {
  const draftId = useId();
  const [draft, setDraft] = useState("");

  // Stands in for a connection, such as a spell checker or a chat socket.
  useEffect(() => {
    events.log("Compose: spell checker connected", "mount");
    return () => events.log("Compose: spell checker disconnected", "cleanup");
  }, [events]);

  return (
    <div className="grid gap-1.5">
      <label htmlFor={draftId} className="text-sm font-semibold text-ink">
        Draft
      </label>
      <Textarea
        id={draftId}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Write a few words, then switch to Inbox and back."
      />
    </div>
  );
}

function Inbox({ events }: { events: EventLogStore }) {
  const [checks, setChecks] = useState(0);

  // Polls while the effect is running. Activity's cleanup stops it on hide.
  useEffect(() => {
    events.log("Inbox: started checking for mail", "mount");
    const timer = window.setInterval(() => setChecks((count) => count + 1), POLL_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
      events.log("Inbox: stopped checking for mail", "cleanup");
    };
  }, [events]);

  return (
    <div className="grid gap-2 text-sm text-ink-2">
      <p className="font-semibold text-ink">No new messages</p>
      <p>
        Checked for mail{" "}
        <output aria-label="Mail checks" className="font-bold tabular-nums text-ink">
          {checks}
        </output>{" "}
        {checks === 1 ? "time" : "times"}, once every {POLL_INTERVAL_MS / 1000} seconds while the check runs.
      </p>
    </div>
  );
}
