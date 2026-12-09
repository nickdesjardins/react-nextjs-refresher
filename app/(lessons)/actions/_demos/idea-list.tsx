"use client";

import { useTransition } from "react";
import { EventLog, useEventLogStore, type EventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { removeIdea, upvoteIdea } from "../_lib/actions";
import type { Idea } from "../_lib/idea-types";

/**
 * Live demo for /actions#actions-outside-forms. A Client Component, because
 * the Upvote buttons call a Server Action from a click handler.
 *
 * - Upvote: onClick, then startTransition(async () => await upvoteIdea(id)).
 *   Each row has its own useTransition, so only that row shows a spinner.
 * - Remove: a form whose action is removeIdea.bind(null, idea.id). No handler.
 */
export function IdeaList({ ideas }: { ideas: Idea[] }) {
  const events = useEventLogStore();

  return (
    // grid-cols-1 (minmax(0, 1fr)) keeps a long unbroken title from widening the page.
    <div className="grid grid-cols-1 gap-4">
      {ideas.length === 0 ? (
        <p className="text-sm text-ink-3">The board is empty. Add an idea below.</p>
      ) : (
        <ul aria-label="Ideas" className="grid grid-cols-1 gap-2">
          {ideas.map((idea) => (
            <IdeaRow key={idea.id} idea={idea} events={events} />
          ))}
        </ul>
      )}
      <EventLog store={events} title="What upvoteIdea returned" />
    </div>
  );
}

function IdeaRow({ idea, events }: { idea: Idea; events: EventLogStore }) {
  const [isPending, startTransition] = useTransition();

  function handleUpvote() {
    events.log(`upvoteIdea("${idea.id}") called inside startTransition`);
    startTransition(async () => {
      // The action's return value comes back to this handler.
      const result = await upvoteIdea(idea.id);
      if (result.ok) {
        events.log(`Returned { ok: true, votes: ${result.votes} } for “${result.title}”`, "success");
      } else {
        events.log(`Returned { ok: false }: ${result.error}`, "warn");
      }
    });
  }

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-rule bg-paper px-3 py-2">
      <span className="min-w-0 flex-1 basis-40 break-words font-semibold text-ink">{idea.title}</span>
      <output aria-label={`Votes for “${idea.title}”`} className="text-sm tabular-nums text-ink-2">
        {idea.votes} {idea.votes === 1 ? "vote" : "votes"}
      </output>
      <div className="flex flex-wrap items-center gap-1">
        <Button size="sm" onClick={handleUpvote} disabled={isPending} aria-label={`Upvote “${idea.title}”`}>
          {isPending ? <Spinner /> : null}
          Upvote
        </Button>
        <form action={removeIdea.bind(null, idea.id)}>
          <Button type="submit" size="sm" variant="ghost" aria-label={`Remove “${idea.title}”`}>
            Remove
          </Button>
        </form>
      </div>
    </li>
  );
}
