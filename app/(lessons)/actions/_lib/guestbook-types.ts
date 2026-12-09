/**
 * Shared, plain module for the guestbook (/actions#server-actions): the entry
 * type, its limits and the validator the Server Action runs.
 */
import { cleanText } from "./clean-text";

export type GuestbookEntry = { id: string; name: string; message: string };

export type GuestbookInput = Pick<GuestbookEntry, "name" | "message">;

export const GUESTBOOK_LIMITS = { name: 40, message: 140, entries: 5 } as const;

/** Reads the form fields and cleans them with cleanText. Missing or non-string values become "". */
export function readGuestbookForm(formData: FormData): GuestbookInput {
  const text = (key: keyof GuestbookInput) => {
    const value = formData.get(key);
    return typeof value === "string" ? cleanText(value) : "";
  };
  return { name: text("name"), message: text("message") };
}

/**
 * The browser checks `required` and `maxLength` first, but anyone can POST to
 * a Server Action without using the form, so the action checks again.
 */
export function isValidGuestbookEntry(input: GuestbookInput): boolean {
  return (
    input.name.length > 0 &&
    input.name.length <= GUESTBOOK_LIMITS.name &&
    input.message.length > 0 &&
    input.message.length <= GUESTBOOK_LIMITS.message
  );
}
