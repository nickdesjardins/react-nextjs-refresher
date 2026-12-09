"use server";

/**
 * Every Server Action on /actions.
 *
 * "use server" at the top of the file turns each export into a Server
 * Function: the code stays on the server, and the browser gets a reference
 * that POSTs back to it. The file may only export async functions (type
 * exports are erased, so they are allowed too).
 *
 * Each action is a public endpoint. Anyone can call it with any arguments,
 * not only through the forms on this page, so every action treats its input
 * as untrusted and checks it. This demo has no users. A real app would also
 * check the session and the user's permissions at the top of each action.
 *
 * The sleep() calls fake network and database latency so pending states are
 * visible. They live in actions, never in reads.
 */
import { refresh, revalidatePath, revalidateTag, updateTag } from "next/cache";
import { sleep } from "@/lib/sleep";
import { cleanText } from "./clean-text";
import { isValidGuestbookEntry, readGuestbookForm } from "./guestbook-types";
import { readIdeaTitle, type UpvoteResult } from "./idea-types";
import { isMessageId, validateMessageText, type SendMessageInput, type SendMessageResult } from "./message-types";
import { emptyRsvpValues, hasErrors, readRsvpForm, validateRsvp, type RsvpState } from "./rsvp-types";
import {
  COUNTER_TAG,
  GUESTBOOK_TAG,
  IDEAS_TAG,
  MESSAGES_TAG,
  RSVP_TAG,
  addVote,
  deleteGuestbookEntry,
  deleteIdea,
  hasMessage,
  hasReplyFrom,
  incrementCount,
  insertGuestbookEntry,
  insertIdea,
  insertMessage,
  insertRsvp,
  resetCount,
} from "./store";

// Lesson 1: a form action. <form action={signGuestbook}> passes the FormData.

export async function signGuestbook(formData: FormData): Promise<void> {
  const entry = readGuestbookForm(formData);
  // A form action returns nothing to the page, so an invalid entry is dropped.
  // useActionState (lesson 2) is how an action reports errors back.
  if (!isValidGuestbookEntry(entry)) return;

  await sleep(300);
  insertGuestbookEntry(entry);
  // Expire the cached list. The page re-renders in this same response.
  updateTag(GUESTBOOK_TAG);
}

/** Bound in the list: removeGuestbookEntry.bind(null, entry.id). */
export async function removeGuestbookEntry(id: string): Promise<void> {
  // The id travels with the request, so it is untrusted like any other input.
  // A real app would also check that the signed-in user wrote this entry.
  if (typeof id !== "string") return;
  deleteGuestbookEntry(id);
  // Expire the list even when nothing was deleted. The entry may already be gone: removed in another tab, shown by a
  // page saved before a restart, or never held by the server instance that got this request. The re-render then shows
  // the list as this server has it.
  updateTag(GUESTBOOK_TAG);
}

// Lesson 2: useActionState. The action receives the previous state first.

export async function submitRsvp(_previous: RsvpState, formData: FormData): Promise<RsvpState> {
  await sleep(700);
  const values = readRsvpForm(formData);
  const errors = validateRsvp(values);

  // Only the server can run this check: it needs the stored replies.
  if (!errors.email && hasReplyFrom(values.email)) {
    errors.email = `${values.email} has already replied.`;
  }

  if (hasErrors(errors)) {
    // Expected errors are return values, not exceptions. `values` goes back so
    // the fields keep what the user typed after React resets the form.
    return { status: "invalid", values, errors, message: "Fix the marked fields and send again." };
  }

  const seats = Number(values.seats);
  insertRsvp({ name: values.name, email: values.email, seats });
  updateTag(RSVP_TAG);
  return {
    status: "saved",
    values: emptyRsvpValues,
    errors: {},
    message: `Thanks, ${values.name}. ${seats === 1 ? "One seat is" : `${seats} seats are`} saved for you.`,
  };
}

// Lesson 3: two slow actions for the useFormStatus demo. They check their
// input, wait, and answer. Nothing is stored.

type EchoResult = { ok: boolean; message: string };

export async function postComment(formData: FormData): Promise<EchoResult> {
  await sleep(1500);
  const comment = formData.get("comment");
  const text = typeof comment === "string" ? comment.trim() : "";
  if (text.length === 0 || text.length > 140) {
    return { ok: false, message: "The server refused the comment: use 1 to 140 characters." };
  }
  return { ok: true, message: `The server received the comment “${text}”.` };
}

export async function subscribeToDigest(formData: FormData): Promise<EchoResult> {
  await sleep(1500);
  const email = formData.get("email");
  const text = typeof email === "string" ? email.trim() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) || text.length > 80) {
    return { ok: false, message: "The server refused the address: it doesn’t look like an email." };
  }
  return { ok: true, message: `The server subscribed ${text} to the digest.` };
}

// Lesson 4: useOptimistic. The thread shows the message before this returns.

export async function sendMessage(input: SendMessageInput): Promise<SendMessageResult> {
  await sleep(1200);
  const text = typeof input?.text === "string" ? cleanText(input.text) : "";
  const problem = validateMessageText(text);
  if (problem) return { ok: false, error: problem };
  if (!isMessageId(input.id) || hasMessage(input.id)) {
    return { ok: false, error: "The server refused the message id." };
  }
  // Demo switch. A real failure would come from validation, permissions or the database.
  if (input.failOnPurpose === true) {
    return { ok: false, error: `The server rejected “${text}”, as the switch asked.` };
  }

  // Other visitors can see the thread, so saved messages get a neutral author. The optimistic copy uses the same label.
  insertMessage({ id: input.id, author: "Visitor", text });
  updateTag(MESSAGES_TAG);
  return { ok: true };
}

// Lesson 5: actions called from event handlers, and one form with two actions.

/** Called from a click handler inside startTransition. Its return value goes back to that handler. */
export async function upvoteIdea(id: string): Promise<UpvoteResult> {
  await sleep(500);
  if (typeof id !== "string") return { ok: false, error: "The server refused the idea id." };
  const idea = addVote(id);
  if (!idea) {
    // Re-render on this path too, so an idea this server doesn't have leaves the list along with the answer.
    updateTag(IDEAS_TAG);
    return { ok: false, error: "That idea isn't on the board anymore." };
  }
  updateTag(IDEAS_TAG);
  return { ok: true, title: idea.title, votes: idea.votes };
}

/** Bound per row: removeIdea.bind(null, idea.id). */
export async function removeIdea(id: string): Promise<void> {
  if (typeof id !== "string") return;
  await sleep(300);
  deleteIdea(id);
  // Expire the list even when nothing was deleted, as in removeGuestbookEntry.
  updateTag(IDEAS_TAG);
}

/** The form's own action: <form action={addIdea}>. */
export async function addIdea(formData: FormData): Promise<void> {
  const title = readIdeaTitle(formData);
  if (!title) return;
  await sleep(300);
  insertIdea(title, 0);
  updateTag(IDEAS_TAG);
}

/** The second button's action: <button formAction={addIdeaWithVote}>. */
export async function addIdeaWithVote(formData: FormData): Promise<void> {
  const title = readIdeaTitle(formData);
  if (!title) return;
  await sleep(300);
  insertIdea(title, 1);
  updateTag(IDEAS_TAG);
}

// Lesson 6: the same write, followed by each way of showing fresh data.
// Each returns the new counter value, so the page can log what the server holds.

const COUNTER_DELAY_MS = 250;

export async function incrementWithUpdateTag(): Promise<number> {
  await sleep(COUNTER_DELAY_MS);
  const value = incrementCount();
  updateTag(COUNTER_TAG); // expire the cached read now; this response re-renders the page
  return value;
}

export async function incrementWithRefresh(): Promise<number> {
  await sleep(COUNTER_DELAY_MS);
  const value = incrementCount();
  refresh(); // re-render the page; cached reads keep their old entries
  return value;
}

export async function incrementWithRevalidateTag(): Promise<number> {
  await sleep(COUNTER_DELAY_MS);
  const value = incrementCount();
  revalidateTag(COUNTER_TAG, "max"); // mark stale; no re-render in this response
  return value;
}

export async function incrementWithRevalidatePath(): Promise<number> {
  await sleep(COUNTER_DELAY_MS);
  const value = incrementCount();
  revalidatePath("/actions"); // invalidate everything cached for this path, then re-render
  return value;
}

export async function incrementOnly(): Promise<number> {
  await sleep(COUNTER_DELAY_MS);
  return incrementCount(); // no revalidation: only this value comes back
}

export async function resetCounter(): Promise<number> {
  const value = resetCount();
  updateTag(COUNTER_TAG);
  return value;
}
