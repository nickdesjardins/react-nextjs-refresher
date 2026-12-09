import type { Metadata } from "next";
import { useId } from "react";
import { Textarea } from "@/components/ui/input";
import { PlaygroundPageHeader } from "../../_components/playground-page-header";
import { TabCounter } from "../../_demos/tab-counter";
import { lessonHref } from "../../_lib/playground";

export const metadata: Metadata = {
  title: "Drafts, navigation playground",
  description: "A playground page whose uncontrolled text area keeps its value while the page is hidden.",
};

/**
 * /architecture/navigation/playground/drafts.
 *
 * The text area is plain server-rendered HTML with no React state. Its
 * value survives a round trip anyway: a hidden page keeps its DOM, so the
 * browser never throws the typed text away.
 */
export default function DraftsPage() {
  const draftId = useId();
  const hintId = useId();

  return (
    <>
      <PlaygroundPageHeader
        title="Drafts"
        file="app/(lessons)/architecture/navigation/playground/drafts/page.tsx"
        backHref={lessonHref("persistent-layouts")}
        backLabel="Back to the lesson on persistent layouts"
      />
      <TabCounter page="Drafts" />
      <div className="grid gap-1.5">
        <label htmlFor={draftId} className="text-sm font-semibold text-ink">
          Draft (no React state)
        </label>
        <Textarea id={draftId} aria-describedby={hintId} rows={3} placeholder="Type a few words, switch tabs, come back" />
        <p id={hintId} className="text-sm text-ink-3">
          Uncontrolled: the browser holds this text in the DOM, and hiding the page keeps the DOM.
        </p>
      </div>
    </>
  );
}
