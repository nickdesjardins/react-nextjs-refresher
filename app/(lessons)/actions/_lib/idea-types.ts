/**
 * Shared, plain module for the idea board (/actions#actions-outside-forms).
 */
import { cleanText } from "./clean-text";

export type Idea = { id: string; title: string; votes: number };

export const IDEA_LIMITS = { title: 60, board: 5 } as const;

/** What upvoteIdea returns to the event handler that awaited it. */
export type UpvoteResult = { ok: true; title: string; votes: number } | { ok: false; error: string };

/** Returns the cleaned title (see cleanText), or null when it is missing, too short or too long. */
export function readIdeaTitle(formData: FormData): string | null {
  const value = formData.get("title");
  if (typeof value !== "string") return null;
  const title = cleanText(value);
  return title.length >= 3 && title.length <= IDEA_LIMITS.title ? title : null;
}
