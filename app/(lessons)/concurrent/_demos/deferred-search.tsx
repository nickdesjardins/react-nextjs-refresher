"use client";

import { useDeferredValue, useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cx } from "@/lib/cx";
import { ROUNDS_PER_ROW, SLOW_ROWS } from "../_lib/busy-work";
import { SlowLog } from "./slow-log";

export type LogWorkload = { lines?: number; rounds?: number };

/**
 * Live demo for /concurrent#use-deferred-value.
 *
 * The input always renders from `query`, so it never lags. The slow log
 * renders from `deferredQuery`. On each keystroke React first renders with
 * the old deferred value, and the memoized log is skipped. Then it renders
 * the log with the new value in the background, and drops that render if
 * another keystroke arrives first. With the switch off, the log renders from
 * `query`, so every keystroke waits for it.
 */
export function DeferredSearch({ lines = SLOW_ROWS, rounds = ROUNDS_PER_ROW }: LogWorkload) {
  const inputId = useId();
  const { hintId } = fieldDescriptionIds(inputId);
  const [defer, setDefer] = useState(true);
  const [query, setQuery] = useState("");
  const [keystrokes, setKeystrokes] = useState(0);
  const deferredQuery = useDeferredValue(query);
  const listQuery = defer ? deferredQuery : query;
  const isStale = listQuery !== query;

  // grid-cols-1 (minmax(0, 1fr)) keeps a long query from widening the page.
  return (
    <div className="grid grid-cols-1 gap-4">
      <Switch
        label="Render the log from useDeferredValue"
        checked={defer}
        onChange={(event) => setDefer(event.target.checked)}
      />

      <Field label="Search the request log" htmlFor={inputId} hint="Try “500”, “POST” or “/api/cart”, and type quickly.">
        <Input
          id={inputId}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setKeystrokes((count) => count + 1);
          }}
          aria-describedby={hintId}
          autoComplete="off"
          spellCheck={false}
        />
      </Field>

      <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-1 text-sm text-ink-2">
        <dt>
          <code className="inline-code">query</code>
        </dt>
        <dd>
          <output aria-label="query" className="break-all font-mono font-bold text-ink">
            “{query}”
          </output>
        </dd>
        <dt>
          <code className="inline-code">deferredQuery</code>
        </dt>
        <dd>
          <output aria-label="deferredQuery" className="break-all font-mono font-bold text-ink">
            “{deferredQuery}”
          </output>
        </dd>
        <dt>Keystrokes</dt>
        <dd>
          <output aria-label="Keystrokes" className="font-bold tabular-nums text-ink">
            {keystrokes}
          </output>
        </dd>
      </dl>

      <div className="min-h-6">{isStale ? <Badge>The log below is stale</Badge> : null}</div>

      {/* The dim waits 200 ms, so a log that catches up quickly never flickers. */}
      <div
        aria-busy={isStale}
        className={cx(
          "rounded-lg border border-rule bg-surface p-4 transition-opacity",
          isStale ? "opacity-50 delay-200 duration-200" : "duration-0",
        )}
      >
        <SlowLog
          query={listQuery}
          lines={lines}
          rounds={rounds}
          emptyText={`Type in the search box to search ${lines} log lines.`}
        />
      </div>
    </div>
  );
}
