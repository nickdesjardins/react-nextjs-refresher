import { describe, expect, it } from "vitest";
import { GUESTBOOK_LIMITS, isValidGuestbookEntry, readGuestbookForm } from "./guestbook-types";

describe("guestbook validation", () => {
  it("cleans the fields and enforces the same limits as the form's maxLength attributes", () => {
    const data = new FormData();
    data.append("name", "  Ada ");
    data.append("message", "   ");
    const entry = readGuestbookForm(data);
    expect(entry).toEqual({ name: "Ada", message: "" });
    expect(isValidGuestbookEntry(entry)).toBe(false);

    expect(isValidGuestbookEntry({ name: "Ada", message: "Hello" })).toBe(true);
    expect(isValidGuestbookEntry({ name: "x".repeat(GUESTBOOK_LIMITS.name + 1), message: "Hello" })).toBe(false);
    expect(isValidGuestbookEntry({ name: "Ada", message: "x".repeat(GUESTBOOK_LIMITS.message + 1) })).toBe(false);
  });

  it("removes bidi controls, and a name of only zero-width spaces fails validation", () => {
    const data = new FormData();
    data.append("name", "\u202EAda");
    data.append("message", "Hello");
    expect(readGuestbookForm(data)).toEqual({ name: "Ada", message: "Hello" });

    // trim() keeps zero-width spaces, so without cleaning this name would pass the "not empty" check.
    const blank = new FormData();
    blank.append("name", "\u200B\u200B");
    blank.append("message", "Hello");
    const entry = readGuestbookForm(blank);
    expect(entry.name).toBe("");
    expect(isValidGuestbookEntry(entry)).toBe(false);
  });
});
