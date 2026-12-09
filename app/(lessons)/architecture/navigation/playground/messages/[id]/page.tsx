import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PlaygroundPageHeader } from "../../../_components/playground-page-header";
import { MESSAGES, getMessage, lessonHref, messageHref } from "../../../_lib/playground";

export const metadata: Metadata = {
  title: "Message, navigation playground",
  description: "The playground's dynamic route, for watching useParams and the selected segments change.",
};

type MessageParams = Promise<{ id: string }>;

/**
 * Every known message is prerendered. Other ids render at request time and
 * end in notFound(). That call runs inside <Suspense>, after the response has
 * started streaming, so the not-found UI arrives with status 200 and a
 * noindex robots tag. In development that happens on every request. In a
 * production build only the first request for an id gets the 200: that visit
 * also renders the page again in the background with the id known, which
 * stores a 404 for it, so later requests get the 404.
 */
export function generateStaticParams() {
  return MESSAGES.map((message) => ({ id: message.id }));
}

/**
 * /architecture/navigation/playground/messages/[id]: the playground's one
 * dynamic route.
 *
 * The page itself doesn't await params. It hands the promise to
 * <MessageBody> inside <Suspense>, so everything else on the page is the
 * same for every id and can be shared by all links to this route.
 */
export default function MessagePage({ params }: { params: MessageParams }) {
  return (
    <>
      <PlaygroundPageHeader
        title="Message"
        file="app/(lessons)/architecture/navigation/playground/messages/[id]/page.tsx"
        backHref={lessonHref("router-hooks")}
        backLabel="Back to the lesson on the router hooks"
      />
      <Suspense fallback={<p className="text-sm text-ink-3">Loading the message…</p>}>
        <MessageBody params={params} />
      </Suspense>
      <nav aria-label="Messages" className="text-sm text-ink-2">
        <p>Open another message and watch useParams change in the readout:</p>
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {MESSAGES.map((message) => (
            <li key={message.id}>
              <Link href={messageHref(message.id)} className="text-ink underline underline-offset-4">
                Message {message.id}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="text-sm text-ink-3">
        Sent here by the form in the{" "}
        <Link href={lessonHref("imperative-navigation")} className="text-ink-2 underline underline-offset-4">
          lesson on navigating from code
        </Link>
        ? The browser’s Back button returns you to it: redirect() in a Server Action pushes a new history entry.
      </p>
    </>
  );
}

async function MessageBody({ params }: { params: MessageParams }) {
  const { id } = await params;
  const message = getMessage(id);
  if (!message) notFound();

  return (
    <article className="grid gap-1 rounded-lg border border-rule bg-paper px-3 py-2.5">
      <h3 className="font-bold text-ink">{message.subject}</h3>
      <p className="text-sm text-ink-3">
        Message {message.id}, from {message.from}
      </p>
      <p className="mt-1 text-sm text-ink-2">{message.body}</p>
    </article>
  );
}
