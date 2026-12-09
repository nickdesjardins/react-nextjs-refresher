import type { Metadata } from "next";
import Link from "next/link";
import { PlaygroundPageHeader } from "../_components/playground-page-header";
import { TabCounter } from "../_demos/tab-counter";
import { lessonHref, tabHref } from "../_lib/playground";

export const metadata: Metadata = {
  title: "Navigation playground",
  description: "A layout with several pages, for trying out links, router hooks and state that survives navigation.",
};

const linkClass = "text-ink underline underline-offset-4";

/**
 * /architecture/navigation/playground: the overview page.
 * A static Server Component; only <TabCounter> runs on the client.
 */
export default function PlaygroundOverviewPage() {
  return (
    <>
      <PlaygroundPageHeader
        title="Overview"
        file="app/(lessons)/architecture/navigation/playground/page.tsx"
        backHref={lessonHref("link-and-prefetching")}
        backLabel="Back to the lesson on links and prefetching"
      />
      <TabCounter page="Overview" />
      <div className="grid gap-2 text-sm text-ink-2">
        <p className="font-semibold text-ink">Things to try</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Compare the load time at the top with the one on the lessons page. A Link keeps the same document, so
            the times match. The plain a element loaded a new document, with a new time.
          </li>
          <li>
            Add to the layout counter and to this page’s counter, type a note, then open the{" "}
            <Link className={linkClass} href={tabHref("inbox")}>
              inbox
            </Link>{" "}
            and come back. The layout kept its state, and so did this page while it was hidden.
          </li>
          <li>
            Watch the readout below the panels while you switch tabs: the pathname and the selected segment change,
            and the layout’s server time doesn’t.
          </li>
          <li>Turn on the switch under the tabs, then click a tab: onNavigate cancels the navigation and logs it.</li>
        </ul>
      </div>
    </>
  );
}
