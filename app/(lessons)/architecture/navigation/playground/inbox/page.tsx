import type { Metadata } from "next";
import Link from "next/link";
import { PlaygroundPageHeader } from "../../_components/playground-page-header";
import { PendingHint } from "../../_demos/pending-hint";
import { TabCounter } from "../../_demos/tab-counter";
import { MESSAGES, lessonHref, messageHref } from "../../_lib/playground";

export const metadata: Metadata = {
  title: "Inbox, navigation playground",
  description: "A playground page with its own counter and links to the dynamic message pages.",
};

/**
 * /architecture/navigation/playground/inbox. A static folder, not a [tab]
 * segment, so Next tracks it as its own page and can keep it hidden, with
 * its state, after you leave.
 */
export default function InboxPage() {
  return (
    <>
      <PlaygroundPageHeader
        title="Inbox"
        file="app/(lessons)/architecture/navigation/playground/inbox/page.tsx"
        backHref={lessonHref("persistent-layouts")}
        backLabel="Back to the lesson on persistent layouts"
      />
      <TabCounter page="Inbox" />
      <div className="grid gap-2">
        <p className="text-sm text-ink-2">
          Each message is the same file, messages/[id]/page.tsx, with a different id. Open one and watch useParams
          in the readout.
        </p>
        <ul className="divide-y divide-rule rounded-lg border border-rule bg-paper">
          {MESSAGES.map((message) => (
            <li key={message.id}>
              <Link
                href={messageHref(message.id)}
                className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-sunken"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{message.subject}</span>
                  <span className="block text-ink-3">From {message.from}</span>
                </span>
                <PendingHint />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
