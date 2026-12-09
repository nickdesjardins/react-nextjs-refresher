/**
 * Shared, plain module for the optimistic thread (/actions#use-optimistic):
 * message types, validation and the useOptimistic reducer.
 */

export type Message = { id: string; author: string; text: string };

/** A message on screen: either saved by the server, or optimistic and still sending. */
export type ThreadMessage = Message & { sending?: boolean };

export const MESSAGE_LIMITS = { text: 120, thread: 6 } as const;

export type SendMessageInput = {
  /** Created in the browser with crypto.randomUUID(), so the saved message keeps the optimistic one’s key. */
  id: string;
  text: string;
  /** Demo switch: asks the server to reject this message. */
  failOnPurpose: boolean;
};

export type SendMessageResult = { ok: true } | { ok: false; error: string };

/**
 * The useOptimistic reducer. React calls it with the server list and each
 * pending message, and calls it again if fresh server data arrives while the
 * transition is still running. By then the saved copy (same id) may already
 * be in the list, so it is not added twice.
 */
export function addPendingMessage(thread: ThreadMessage[], pending: ThreadMessage): ThreadMessage[] {
  return thread.some((message) => message.id === pending.id) ? thread : [...thread, pending];
}

/** Returns an error message, or null when the text can be sent. */
export function validateMessageText(text: string): string | null {
  if (text.length === 0) return "Write a message first.";
  if (text.length > MESSAGE_LIMITS.text) return `Keep messages to ${MESSAGE_LIMITS.text} characters.`;
  return null;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The id comes from the browser, so the server checks its shape before storing it. */
export function isMessageId(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}
