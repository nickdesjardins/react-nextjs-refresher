import { memo } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { shortHash, slowHash } from "../_lib/busy-work";
import { logLine, splitMatches } from "../_lib/fake-data";

export type SlowLogProps = {
  query: string;
  lines: number;
  rounds: number;
  /** What to show while the query is empty. Nothing slow renders then. */
  emptyText: string;
};

/**
 * A request log that is slow to render on purpose, used by both
 * useDeferredValue demos. Every line runs `slowHash`, so a render with a
 * non-empty query takes a noticeable fraction of a second.
 *
 * memo() is what makes useDeferredValue pay off: the urgent render passes the
 * old deferred query, the props are unchanged, and React skips this
 * component. Without memo() it would re-render in the urgent pass as well.
 *
 * The CommitCounter sits outside both branches so it keeps counting when the
 * query is cleared.
 *
 * No "use client": only Client Components import it, so it runs on the client.
 */
function SlowLogImpl({ query, lines, rounds, emptyText }: SlowLogProps) {
  const needle = query.toLowerCase();
  const rows = [];
  let matches = 0;
  if (query !== "") {
    for (let index = 1; index <= lines; index++) {
      const text = logLine(index);
      if (text.toLowerCase().includes(needle)) matches++;
      rows.push(<LogRow key={index} index={index} text={text} query={query} rounds={rounds} />);
    }
  }

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-2">
        {query === "" ? (
          <p>{emptyText}</p>
        ) : (
          <p>
            <output aria-label="Matching lines" className="font-bold tabular-nums text-ink">
              {matches} of {lines}
            </output>{" "}
            {/* break-all: a long query typed without spaces wraps instead of widening the page. */}
            lines match <span className="break-all">“{query}”</span>
          </p>
        )}
        <CommitCounter label="renders of the log" />
      </div>
      {query === "" ? null : (
        <div
          role="region"
          aria-label="Request log"
          tabIndex={0}
          className="max-h-64 overflow-y-auto rounded-md border border-rule bg-paper"
        >
          <ol className="divide-y divide-rule font-mono text-xs">{rows}</ol>
        </div>
      )}
    </div>
  );
}

export const SlowLog = memo(SlowLogImpl);

function LogRow({ index, text, query, rounds }: { index: number; text: string; query: string; rounds: number }) {
  const trace = shortHash(slowHash(index, rounds)); // the deliberately slow, pure part
  return (
    <li className="flex flex-wrap items-baseline gap-x-3 px-3 py-1.5">
      <span className="text-ink-2">
        {splitMatches(text, query).map((part, position) =>
          part.match ? (
            <mark
              key={position}
              className="rounded-sm bg-sunken px-0.5 font-bold text-ink underline decoration-2 underline-offset-2"
            >
              {part.text}
            </mark>
          ) : (
            <span key={position}>{part.text}</span>
          ),
        )}
      </span>
      <span className="ml-auto text-ink-3">trace {trace}</span>
    </li>
  );
}
