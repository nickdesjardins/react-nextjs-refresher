import { getRsvpSummary } from "../_lib/store";

/**
 * Server Component for /actions#use-action-state: a summary of the stored
 * replies. getRsvpSummary() is a cached read tagged "actions:rsvps", and
 * submitRsvp calls updateTag with that tag, so a saved reply shows up here in
 * the same response that returns the success message.
 */
export async function RsvpReplies() {
  const summary = await getRsvpSummary();

  return (
    <div className="break-words rounded-lg border border-rule bg-paper px-4 py-3 text-sm">
      <p className="font-bold text-ink">
        {summary.replies} {summary.replies === 1 ? "reply" : "replies"}, {summary.seats}{" "}
        {summary.seats === 1 ? "seat" : "seats"}
      </p>
      <p className="mt-1 text-ink-3">Latest replies</p>
      <ul className="mt-1 grid gap-0.5 text-ink-2">
        {summary.latest.map((reply) => (
          <li key={reply.id}>
            {reply.name}, {reply.seats} {reply.seats === 1 ? "seat" : "seats"}
          </li>
        ))}
      </ul>
    </div>
  );
}
