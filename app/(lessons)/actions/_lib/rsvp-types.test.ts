import { describe, expect, it } from "vitest";
import { MAX_SEATS, hasErrors, readRsvpForm, validateRsvp, type RsvpValues } from "./rsvp-types";

const valid: RsvpValues = { name: "Lin Park", email: "lin@example.com", seats: "2" };

describe("readRsvpForm", () => {
  it("trims the fields and turns missing or non-string values into empty strings", () => {
    const data = new FormData();
    data.append("name", "  Lin  ");
    data.append("email", new Blob(["x"]));
    expect(readRsvpForm(data)).toEqual({ name: "Lin", email: "", seats: "" });
  });
});

describe("validateRsvp", () => {
  it("accepts a complete reply and reports every invalid field at once", () => {
    expect(hasErrors(validateRsvp(valid))).toBe(false);

    const errors = validateRsvp({ name: "L", email: "not-an-email", seats: "" });
    expect(Object.keys(errors).sort()).toEqual(["email", "name", "seats"]);
    expect(hasErrors(errors)).toBe(true);
    expect(validateRsvp({ ...valid, name: "x".repeat(41) }).name).toMatch(/40 characters/);
  });

  it("only accepts whole seat counts from 1 to the maximum", () => {
    for (const seats of ["0", "1.5", String(MAX_SEATS + 1), "two"]) {
      expect(validateRsvp({ ...valid, seats }).seats).toBeDefined();
    }
    expect(validateRsvp({ ...valid, seats: String(MAX_SEATS) }).seats).toBeUndefined();
  });
});
