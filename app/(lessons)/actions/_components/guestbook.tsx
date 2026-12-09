import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { removeGuestbookEntry, signGuestbook } from "../_lib/actions";
import { GUESTBOOK_LIMITS } from "../_lib/guestbook-types";
import { getGuestbookEntries } from "../_lib/store";

/**
 * Server Components for /actions#server-actions.
 *
 * No "use client" anywhere in this file: the form is plain HTML whose action
 * is a Server Action. There is no onSubmit, no fetch and no state. It works
 * before JavaScript loads, and after hydration React submits it without a
 * page load.
 *
 * Other visitors can see the name, so its hint asks for a made-up one, and the
 * input sets autoComplete="off" so the browser doesn't offer the visitor's
 * saved name. Browsers treat it as a request.
 */
export function GuestbookForm() {
  const nameId = useId();
  const messageId = useId();

  return (
    <form action={signGuestbook} className="grid gap-3">
      <Field
        label="Name"
        htmlFor={nameId}
        hint={`Up to ${GUESTBOOK_LIMITS.name} characters. Other visitors can see it, so make one up.`}
      >
        <Input
          id={nameId}
          name="name"
          required
          maxLength={GUESTBOOK_LIMITS.name}
          autoComplete="off"
          aria-describedby={fieldDescriptionIds(nameId).hintId}
        />
      </Field>
      <Field label="Message" htmlFor={messageId} hint={`Up to ${GUESTBOOK_LIMITS.message} characters.`}>
        <Textarea
          id={messageId}
          name="message"
          required
          maxLength={GUESTBOOK_LIMITS.message}
          rows={2}
          aria-describedby={fieldDescriptionIds(messageId).hintId}
        />
      </Field>
      <div>
        <Button type="submit" variant="primary">
          Sign the guestbook
        </Button>
      </div>
    </form>
  );
}

/**
 * The entries come from a cached read (getGuestbookEntries uses "use cache"
 * and the tag "actions:guestbook"). Each Remove button is a small form whose
 * action has the entry's id bound to it.
 */
export async function GuestbookEntries() {
  const entries = await getGuestbookEntries();

  if (entries.length === 0) {
    return <p className="text-sm text-ink-3">No entries yet. Sign the guestbook to add one.</p>;
  }

  return (
    <ul aria-label="Guestbook entries" className="grid grid-cols-1 gap-2">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 rounded-lg border border-rule bg-paper px-3 py-2"
        >
          <div className="min-w-0">
            <p className="break-words text-sm font-bold text-ink">{entry.name}</p>
            <p className="break-words text-sm text-ink-2">{entry.message}</p>
          </div>
          {/* removeGuestbookEntry receives entry.id first, then the FormData. */}
          <form action={removeGuestbookEntry.bind(null, entry.id)}>
            <Button type="submit" size="sm" variant="ghost" aria-label={`Remove the entry by ${entry.name}`}>
              Remove
            </Button>
          </form>
        </li>
      ))}
    </ul>
  );
}
