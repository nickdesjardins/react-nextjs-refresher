import { getRsvpSummary } from "../_lib/store";

/**
 * Server Component for /actions#use-action-state: a summary of the stored
 * replies. getRsvpSummary() is a cached read tagged "actions:rsvps", and
 * submitRsvp calls updateTag with that tag, so a saved reply shows up here in
 * the same response that returns the success message.
 *
 * Each name sits in a <bdi>, so a right-to-left name, such as one in Hebrew or
 * Arabic, can't pull the comma and the seat count after it out of order.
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
      {/* grid-cols-1 is minmax(0, 1fr), so break-words can wrap a long name (up to 40 characters) inside the box. */}
      <ul className="mt-1 grid grid-cols-1 gap-0.5 text-ink-2">
        {summary.latest.map((reply) => (
          <li key={reply.id}>
            <bdi>{reply.name}</bdi>, {reply.seats} {reply.seats === 1 ? "seat" : "seats"}
          </li>
        ))}
      </ul>
    </div>
  );
}
