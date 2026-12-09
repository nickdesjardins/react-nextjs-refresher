"use client";

import { useEffect, useId, useState } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { EventLog, useEventLogStore, type EventLogStore } from "@/components/demo/event-log";
import { Input } from "@/components/ui/input";
import { filterHooks, sameNames } from "../_lib/hook-names";

/**
 * Live demo for /effects#derived-state.
 *
 * Client Component: it re-renders on every keystroke.
 *
 * Two lists filtered by the same input:
 * - <ListWithEffectCopy> keeps the filtered list in state and updates it in
 *   an effect: a deliberate anti-pattern. Each change commits once with the
 *   old list, then renders again when the effect sets the new one.
 * - <DerivedList> computes the list during render. One render per change,
 *   and the list can never disagree with the input.
 */
export function DerivedStateDemo() {
  const inputId = useId();
  const effectHeadingId = useId();
  const derivedHeadingId = useId();
  const [query, setQuery] = useState("");
  const staleLog = useEventLogStore();

  return (
    // grid-cols-1 (a minmax(0, 1fr) column) keeps a long unbroken query, which
    // the log echoes, from widening the demo past a narrow screen.
    <div className="grid grid-cols-1 gap-5">
      <div className="grid max-w-sm gap-1.5">
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          Filter the hooks
        </label>
        <Input
          id={inputId}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try “effect”"
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section aria-labelledby={effectHeadingId} className="grid content-start gap-2">
          <h4 id={effectHeadingId} className="font-bold text-ink">
            Copied into state by an effect
          </h4>
          <ListWithEffectCopy query={query} staleLog={staleLog} />
        </section>
        <section aria-labelledby={derivedHeadingId} className="grid content-start gap-2">
          <h4 id={derivedHeadingId} className="font-bold text-ink">
            Derived during render
          </h4>
          <DerivedList query={query} />
        </section>
      </div>

      <EventLog store={staleLog} title="Stale commits" emptyText="No stale commits yet. Type in the filter." />
    </div>
  );
}

function ListWithEffectCopy({ query, staleLog }: { query: string; staleLog: EventLogStore }) {
  const [visible, setVisible] = useState(() => filterHooks(query));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- deliberate anti-pattern: copying a value that render can compute
    setVisible(filterHooks(query));
  }, [query]);

  // Demo instrumentation, not part of the pattern: after every commit, check
  // whether the list this commit put on screen matches the input.
  useEffect(() => {
    if (!sameNames(visible, filterHooks(query))) {
      staleLog.log(`Effect copy committed the previous list while the input reads “${query}”`, "warn");
    }
  });

  return (
    <>
      <CommitCounter className="justify-self-start" />
      <HookList names={visible} />
    </>
  );
}

function DerivedList({ query }: { query: string }) {
  // Computed from the current props during render: never out of date.
  const visible = filterHooks(query);

  return (
    <>
      <CommitCounter className="justify-self-start" />
      <HookList names={visible} />
    </>
  );
}

function HookList({ names }: { names: string[] }) {
  return (
    <div className="rounded-lg border border-rule bg-paper px-3 py-2">
      <p className="text-sm text-ink-3">{names.length === 1 ? "1 match" : `${names.length} matches`}</p>
      {names.length > 0 ? (
        <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[0.8rem] text-ink">
          {names.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
