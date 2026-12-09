"use client";

import { Fragment, useEffect, useEffectEvent, useId, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Live demo for /hooks#stale-closures. A Client Component: three intervals
 * run in the browser.
 *
 * Every ticker adds `step` to its count once a second from an effect with an
 * empty dependency array, so each effect runs once, on mount. Their callbacks
 * read `count` and `step` in different ways:
 *
 * 1. StaleTicker reads both from the closure: the first render's values.
 * 2. UpdaterTicker gets `count` from the updater, so the count moves, but
 *    `step` still comes from the first render.
 * 3. EffectEventTicker reads `step` inside an Effect Event, which always sees
 *    the latest render's values.
 *
 * The two disabled lint warnings below are the bugs this demo shows.
 */

type TickerInfo = { title: string; code: string; verdict: string };

const TICKERS = {
  stale: {
    title: "Stale closure",
    code: "setCount(count + step)",
    verdict: "Stuck: the interval keeps the first render’s count and step.",
  },
  updater: {
    title: "Updater function",
    code: "setCount((c) => c + step)",
    verdict: "Counts, but the step is stale: the slider changes nothing.",
  },
  effectEvent: {
    title: "useEffectEvent",
    code: "useEffectEvent(() => setCount((c) => c + step))",
    verdict: "Counts and follows the slider, and the interval never restarts.",
  },
} satisfies Record<string, TickerInfo>;

function TickerCard({ title, code, verdict, count }: TickerInfo & { count: number | null }) {
  return (
    <div className="grid min-w-0 content-start gap-2 rounded-lg border border-rule p-4">
      <h4 className="font-bold text-ink">{title}</h4>
      <p className="break-words font-mono text-xs text-ink-2">{code}</p>
      {/* role="timer": updates aren't announced, which matters for a value that changes every second. */}
      <p role="timer" aria-label={`${title} count`} className="text-4xl font-extrabold tabular-nums text-ink">
        {count ?? "–"}
      </p>
      <p className="text-sm text-ink-3">{verdict}</p>
    </div>
  );
}

function StaleTicker({ step }: { step: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      // This closure was created during the first render: count is 0 and
      // step is whatever it was then, on every tick.
      setCount(count + step);
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate bug: stale closure demo, count and step come from the first render
  }, []);

  return <TickerCard {...TICKERS.stale} count={count} />;
}

function UpdaterTicker({ step }: { step: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      // The updater receives the latest count, so the count no longer needs
      // the closure. `step` still does.
      setCount((c) => c + step);
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate bug: stale closure demo, step comes from the first render
  }, []);

  return <TickerCard {...TICKERS.updater} count={count} />;
}

function EffectEventTicker({ step }: { step: number }) {
  const [count, setCount] = useState(0);

  // An Effect Event: a function the effect can call that always sees the
  // latest props and state, and isn't a dependency.
  const onTick = useEffectEvent(() => {
    setCount((c) => c + step);
  });

  useEffect(() => {
    const id = window.setInterval(() => onTick(), 1000);
    return () => window.clearInterval(id);
  }, []); // Effect Events never go in the dependency array.

  return <TickerCard {...TICKERS.effectEvent} count={count} />;
}

export function StaleTickers() {
  const [step, setStep] = useState(1);
  // null: the tickers aren't mounted, so nothing runs until you ask.
  // A number: the key of the current run. A new key remounts all three.
  const [run, setRun] = useState<number | null>(null);
  const stepId = useId();

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label htmlFor={stepId} className="font-semibold text-ink">
            Step
          </label>
          <input
            id={stepId}
            type="range"
            min={1}
            max={5}
            value={step}
            onChange={(event) => setStep(Number(event.target.value))}
            className="accent-current"
          />
          <span className="w-4 font-bold tabular-nums text-ink">{step}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={run === null ? "primary" : "secondary"} onClick={() => setRun((current) => (current ?? 0) + 1)}>
            {run === null ? "Start the tickers" : "Restart the tickers"}
          </Button>
          {run === null ? null : (
            <Button variant="ghost" onClick={() => setRun(null)}>
              Stop the tickers
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {run === null ? (
          <>
            <TickerCard {...TICKERS.stale} count={null} />
            <TickerCard {...TICKERS.updater} count={null} />
            <TickerCard {...TICKERS.effectEvent} count={null} />
          </>
        ) : (
          <Fragment key={run}>
            <StaleTicker step={step} />
            <UpdaterTicker step={step} />
            <EffectEventTicker step={step} />
          </Fragment>
        )}
      </div>
    </div>
  );
}
