import { memo } from "react";
import { shortHash, slowHash } from "../_lib/busy-work";
import { changelogEntry } from "../_lib/fake-data";

export type Workload = {
  /** Number of slow rows. */
  rows: number;
  /** Rounds of busy work per row (see ../_lib/busy-work.ts). */
  rounds: number;
};

/**
 * The slow panel for /concurrent#use-transition: a changelog whose rows each
 * do a fixed amount of pure busy work while rendering.
 *
 * No "use client": only ./transition-tabs.tsx, a Client Component, imports it.
 */
function SlowChangelogImpl({ rows, rounds }: Workload) {
  const entries = [];
  for (let index = rows; index >= 1; index--) {
    entries.push(<ChangelogRow key={index} index={index} rounds={rounds} />);
  }
  return (
    <div
      role="region"
      aria-label="Changelog"
      tabIndex={0}
      className="max-h-64 overflow-y-auto rounded-md border border-rule bg-paper"
    >
      <ol className="divide-y divide-rule text-sm">{entries}</ol>
    </div>
  );
}

/**
 * memo: the tab buttons re-render the parent on every click. Its props don't
 * change, so memo lets React skip this list during those renders.
 */
export const SlowChangelog = memo(SlowChangelogImpl);

/**
 * One row per component. During a transition, React checks for more urgent
 * work between components, never in the middle of one. Many small slow
 * components let it pause; one big slow component would not.
 */
function ChangelogRow({ index, rounds }: { index: number; rounds: number }) {
  const build = shortHash(slowHash(index, rounds)); // the deliberately slow, pure part
  const entry = changelogEntry(index);
  return (
    <li className="flex flex-wrap items-baseline gap-x-3 px-3 py-1.5">
      <span className="font-mono text-xs tabular-nums text-ink-3">{entry.version}</span>
      <span className="text-ink-2">{entry.title}</span>
      <span className="ml-auto font-mono text-xs text-ink-3">build {build}</span>
    </li>
  );
}
