"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatElapsed, useStopwatch } from "../_lib/use-stopwatch";
import { useTypingTest, wordsPerMinute } from "../_lib/use-typing-test";

/**
 * Live demo for /hooks#custom-hooks. A Client Component: both panels hold
 * state and run intervals in the browser.
 *
 * Two independent components share the same logic. Neither knows how the
 * stopwatch works, and each call to useStopwatch() has its own state.
 */
export function StopwatchPanels() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Stopwatch />
      <TypingTest />
    </div>
  );
}

function Stopwatch() {
  const { elapsedMs, running, start, stop, reset } = useStopwatch();

  return (
    <section aria-label="Stopwatch" className="grid min-w-0 content-start gap-3 rounded-lg border border-rule p-4">
      <h4 className="text-sm text-ink-2">
        <code className="font-mono font-bold text-ink">{"<Stopwatch>"}</code> calls{" "}
        <code className="font-mono">{"useStopwatch()"}</code>
      </h4>
      {/* role="timer": its live updates are off by default, so screen readers don't announce every tick. */}
      <p role="timer" aria-label="Stopwatch time" className="text-4xl font-extrabold tabular-nums text-ink">
        {formatElapsed(elapsedMs)}
      </p>
      <div className="flex flex-wrap gap-2">
        {running ? (
          <Button onClick={stop}>Stop the stopwatch</Button>
        ) : (
          <Button variant="primary" onClick={start}>
            Start the stopwatch
          </Button>
        )}
        <Button variant="ghost" onClick={reset}>
          Reset
        </Button>
      </div>
    </section>
  );
}

const SENTENCE = "Hooks share logic, not state.";

function TypingTest() {
  const test = useTypingTest(SENTENCE);
  const inputId = useId();
  const { hintId, errorId } = fieldDescriptionIds(inputId);
  const error = test.onTrack ? undefined : "That doesn’t match the sentence. Fix the typo to finish.";

  return (
    <section aria-label="Typing test" className="grid min-w-0 content-start gap-3 rounded-lg border border-rule p-4">
      <h4 className="text-sm text-ink-2">
        <code className="font-mono font-bold text-ink">{"<TypingTest>"}</code> calls{" "}
        <code className="font-mono">{"useTypingTest()"}</code>, which calls{" "}
        <code className="font-mono">{"useStopwatch()"}</code>
      </h4>
      <p className="font-mono text-sm text-ink">{SENTENCE}</p>
      <Field
        label="Type the sentence above"
        htmlFor={inputId}
        hint="The timer starts on your first keystroke and stops when the text matches."
        error={error}
      >
        <Input
          id={inputId}
          value={test.typed}
          readOnly={test.done}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hintId}
          onChange={(event) => test.type(event.target.value)}
        />
      </Field>
      <p role="timer" aria-label="Typing time" className="text-2xl font-extrabold tabular-nums text-ink">
        {formatElapsed(test.elapsedMs)}
      </p>
      <p aria-live="polite" className="min-h-6 text-sm text-ink-2">
        {test.done
          ? `Done in ${(test.elapsedMs / 1000).toFixed(1)} s, about ${wordsPerMinute(SENTENCE.length, test.elapsedMs)} words per minute.`
          : null}
      </p>
      <div>
        <Button variant="ghost" onClick={test.restart}>
          Restart the typing test
        </Button>
      </div>
    </section>
  );
}
