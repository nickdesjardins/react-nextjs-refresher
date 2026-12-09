/**
 * The fake database behind every demo on /actions.
 *
 * A plain server module, not "use server": it exports constants and
 * synchronous functions, and a "use server" file may only export async
 * functions. `import "server-only"` turns any import from a Client Component
 * into a build error.
 *
 * The data lives on globalThis, so the Server Actions and the Server
 * Component render share one copy, and it survives hot reloads in dev.
 * Restarting the server resets it, but next start also saves regenerated
 * pages to disk, so after a restart a page can show older rows until an
 * action calls updateTag. On a serverless host, each instance keeps its own
 * copy. Every list is capped.
 *
 * Reads come in two kinds, and each pairs with one way to show fresh data:
 * - Cached: "use cache" + cacheLife("max") + cacheTag(tag). The result is
 *   prerendered into the static shell. Actions call updateTag(tag) after a write.
 * - Request time: `await io()` first, so the read never runs while the page
 *   is prerendered. Actions call refresh() after a write.
 */
import "server-only";
import { cacheLife, cacheTag, io } from "next/cache";
import { appendCapped } from "./capped-list";
import { GUESTBOOK_LIMITS, type GuestbookEntry, type GuestbookInput } from "./guestbook-types";
import { IDEA_LIMITS, type Idea } from "./idea-types";
import { MESSAGE_LIMITS, type Message } from "./message-types";

// Cache tags are namespaced by module.
export const GUESTBOOK_TAG = "actions:guestbook";
export const RSVP_TAG = "actions:rsvps";
export const MESSAGES_TAG = "actions:messages";
export const IDEAS_TAG = "actions:ideas";
export const COUNTER_TAG = "actions:counter";

type Rsvp = { id: string; name: string; email: string; seats: number };

export type RsvpSummary = {
  replies: number;
  seats: number;
  latest: { id: string; name: string; seats: number }[];
};

type DemoData = {
  guestbook: GuestbookEntry[];
  rsvps: Rsvp[];
  rsvpTotals: { replies: number; seats: number };
  messages: Message[];
  ideas: Idea[];
  counter: number;
};

const RSVP_LIMIT = 12;

// The form's hint promises that ada@example.com has already replied, so the
// seeded replies stay in the duplicate check after the capped list drops them.
const SEED_RSVPS: readonly Rsvp[] = [
  { id: "r-seed-1", name: "Ada Lovelace", email: "ada@example.com", seats: 2 },
  { id: "r-seed-2", name: "Grace Hopper", email: "grace@example.com", seats: 1 },
];

// Fixed seed values: no clocks or random ids, so prerendering stays deterministic. Rows added later get random ids
// from createId, which only actions call.
function seed(): DemoData {
  return {
    guestbook: [
      { id: "g-seed-1", name: "Ada", message: "Signed with a form that posts straight to a server function." },
      { id: "g-seed-2", name: "Lin", message: "No API route, no fetch call, no loading flag." },
    ],
    rsvps: SEED_RSVPS.map((reply) => ({ ...reply })),
    rsvpTotals: { replies: 2, seats: 3 },
    messages: [
      { id: "m-seed-1", author: "Lin", text: "Send a message: it shows up before the server has answered." },
      { id: "m-seed-2", author: "Ada", text: "Then make a send fail and watch it roll back." },
    ],
    ideas: [
      { id: "i-seed-1", title: "Dark mode for code blocks", votes: 4 },
      { id: "i-seed-2", title: "A printable cheat sheet", votes: 2 },
      { id: "i-seed-3", title: "Keyboard shortcuts for the pager", votes: 1 },
    ],
    counter: 0,
  };
}

const globalForDemo = globalThis as typeof globalThis & { __actionsLessonStore?: DemoData };

function db(): DemoData {
  globalForDemo.__actionsLessonStore ??= seed();
  return globalForDemo.__actionsLessonStore;
}

/**
 * Ids for new rows. They are random rather than a counter, so two server instances, or one server before and
 * after a restart, are very unlikely to give different rows the same id. Only actions add rows, so the prerender
 * never calls this.
 */
function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

// Guestbook (/actions#server-actions)

export async function getGuestbookEntries(): Promise<GuestbookEntry[]> {
  "use cache";
  cacheLife("max");
  cacheTag(GUESTBOOK_TAG);
  return db().guestbook.map((entry) => ({ ...entry }));
}

export function insertGuestbookEntry(input: GuestbookInput): void {
  const data = db();
  data.guestbook = appendCapped(data.guestbook, { id: createId("g"), ...input }, GUESTBOOK_LIMITS.entries);
}

/** Returns false when no entry has that id. */
export function deleteGuestbookEntry(id: string): boolean {
  const data = db();
  const remaining = data.guestbook.filter((entry) => entry.id !== id);
  if (remaining.length === data.guestbook.length) return false;
  data.guestbook = remaining;
  return true;
}

// RSVPs (/actions#use-action-state)

export async function getRsvpSummary(): Promise<RsvpSummary> {
  "use cache";
  cacheLife("max");
  cacheTag(RSVP_TAG);
  const { rsvps, rsvpTotals } = db();
  return {
    ...rsvpTotals,
    latest: rsvps
      .slice(-3)
      .reverse()
      .map(({ id, name, seats }) => ({ id, name, seats })),
  };
}

/** Not cached on purpose: validation must see the latest replies. The seeded replies always count. */
export function hasReplyFrom(email: string): boolean {
  const normalized = email.toLowerCase();
  return [...SEED_RSVPS, ...db().rsvps].some((reply) => reply.email === normalized);
}

export function insertRsvp(reply: { name: string; email: string; seats: number }): void {
  const data = db();
  const saved: Rsvp = { id: createId("r"), ...reply, email: reply.email.toLowerCase() };
  data.rsvps = appendCapped(data.rsvps, saved, RSVP_LIMIT);
  data.rsvpTotals = { replies: data.rsvpTotals.replies + 1, seats: data.rsvpTotals.seats + reply.seats };
}

// Message thread (/actions#use-optimistic)

export async function getMessages(): Promise<Message[]> {
  "use cache";
  cacheLife("max");
  cacheTag(MESSAGES_TAG);
  return db().messages.map((message) => ({ ...message }));
}

export function hasMessage(id: string): boolean {
  return db().messages.some((message) => message.id === id);
}

export function insertMessage(message: Message): void {
  const data = db();
  data.messages = appendCapped(data.messages, message, MESSAGE_LIMITS.thread);
}

// Idea board (/actions#actions-outside-forms)

export async function getIdeas(): Promise<Idea[]> {
  "use cache";
  cacheLife("max");
  cacheTag(IDEAS_TAG);
  return db().ideas.map((idea) => ({ ...idea }));
}

export function insertIdea(title: string, votes: number): void {
  const data = db();
  data.ideas = appendCapped(data.ideas, { id: createId("i"), title, votes }, IDEA_LIMITS.board);
}

/** Adds one vote. Returns a copy of the updated idea, or null when it no longer exists. */
export function addVote(id: string): Idea | null {
  const data = db();
  const index = data.ideas.findIndex((idea) => idea.id === id);
  if (index === -1) return null;
  const updated = { ...data.ideas[index], votes: data.ideas[index].votes + 1 };
  data.ideas = data.ideas.map((idea, i) => (i === index ? updated : idea));
  return { ...updated };
}

/** Returns false when no idea has that id. */
export function deleteIdea(id: string): boolean {
  const data = db();
  const remaining = data.ideas.filter((idea) => idea.id !== id);
  if (remaining.length === data.ideas.length) return false;
  data.ideas = remaining;
  return true;
}

// Counter (/actions#revalidation)

/** Cached read: stays the same until the counter tag is invalidated. */
export async function getCachedCount(): Promise<number> {
  "use cache";
  cacheLife("max");
  cacheTag(COUNTER_TAG);
  return db().counter;
}

/** Request-time read: io() keeps it out of the prerender, so every render reads the current value. */
export async function readCountNow(): Promise<number> {
  await io();
  return db().counter;
}

export function incrementCount(): number {
  const data = db();
  data.counter += 1;
  return data.counter;
}

export function resetCount(): number {
  db().counter = 0;
  return 0;
}
