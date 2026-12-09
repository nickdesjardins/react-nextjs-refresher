import { useState } from "react";
import { useStopwatch } from "./use-stopwatch";

/**
 * A custom hook built on another custom hook (/hooks#custom-hooks). Hooks
 * compose the way functions do, because they are functions.
 *
 * The stopwatch starts on the first keystroke and stops when the text matches
 * the target. Both happen in the change handler, where the event is, so no
 * effect is needed.
 */
export function useTypingTest(target: string) {
  const stopwatch = useStopwatch();
  const [typed, setTyped] = useState("");
  const done = typed === target;

  function type(next: string) {
    if (done) return;
    if (typed === "" && next !== "") stopwatch.start();
    if (next === target) stopwatch.stop();
    setTyped(next);
  }

  function restart() {
    stopwatch.reset();
    setTyped("");
  }

  return {
    typed,
    type,
    done,
    /** False as soon as the text stops matching the start of the target. */
    onTrack: target.startsWith(typed),
    elapsedMs: stopwatch.elapsedMs,
    restart,
  };
}

/** Words per minute, counting five characters as a word. */
export function wordsPerMinute(characters: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return Math.round(characters / 5 / (elapsedMs / 60_000));
}
