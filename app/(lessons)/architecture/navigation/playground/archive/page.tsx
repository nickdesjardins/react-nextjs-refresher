import type { Metadata } from "next";
import { PlaygroundPageHeader } from "../../_components/playground-page-header";
import { TabCounter } from "../../_demos/tab-counter";
import { lessonHref } from "../../_lib/playground";

export const metadata: Metadata = {
  title: "Archive, navigation playground",
  description: "A playground page whose details element stays open while the page is hidden.",
};

const ARCHIVED = ["Moved to the App Router", "Removed next/router imports", "Replaced getLayout with layout.tsx"];

/**
 * /architecture/navigation/playground/archive.
 *
 * The <details> element is server-rendered HTML. Whether it's open lives in
 * the DOM, and a hidden page keeps its DOM, so it stays open across a round
 * trip.
 */
export default function ArchivePage() {
  return (
    <>
      <PlaygroundPageHeader
        title="Archive"
        file="app/(lessons)/architecture/navigation/playground/archive/page.tsx"
        backHref={lessonHref("persistent-layouts")}
        backLabel="Back to the lesson on persistent layouts"
      />
      <TabCounter page="Archive" />
      <details className="rounded-lg border border-rule bg-paper px-3 py-2 text-sm">
        <summary className="cursor-pointer font-semibold text-ink">Archived messages (open me, then switch tabs)</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-2">
          {ARCHIVED.map((subject) => (
            <li key={subject}>{subject}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
