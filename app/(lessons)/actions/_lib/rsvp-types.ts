/**
 * Shared, plain module for the RSVP form (/actions#use-action-state).
 *
 * It can't live in actions.ts: a "use server" file may only export async
 * functions, and the client form needs `initialRsvpState` too. Tests import
 * the validators from here directly.
 */
import { cleanText } from "./clean-text";

export const MAX_SEATS = 6;

export type RsvpField = "name" | "email" | "seats";

/** What the user typed, as strings, so the form can echo it back unchanged. */
export type RsvpValues = Record<RsvpField, string>;

export type RsvpErrors = Partial<Record<RsvpField, string>>;

export type RsvpState = {
  status: "idle" | "invalid" | "saved";
  /** Rendered as each field's defaultValue. */
  values: RsvpValues;
  errors: RsvpErrors;
  message: string;
};

export const emptyRsvpValues: RsvpValues = { name: "", email: "", seats: "1" };

export const initialRsvpState: RsvpState = {
  status: "idle",
  values: emptyRsvpValues,
  errors: {},
  message: "",
};

/**
 * Reads the three fields and cleans them with cleanText. FormData values can be files or missing, so anything that
 * isn't a string becomes "".
 */
export function readRsvpForm(formData: FormData): RsvpValues {
  const text = (key: RsvpField) => {
    const value = formData.get(key);
    return typeof value === "string" ? cleanText(value) : "";
  };
  return { name: text("name"), email: text("email"), seats: text("seats") };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Format checks. The duplicate-email check needs the store, so the action adds it. */
export function validateRsvp(values: RsvpValues): RsvpErrors {
  const errors: RsvpErrors = {};

  if (values.name.length < 2) {
    errors.name = "Enter a made-up name, at least 2 characters.";
  } else if (values.name.length > 40) {
    errors.name = "Keep the name to 40 characters or fewer.";
  }

  if (!EMAIL_PATTERN.test(values.email) || values.email.length > 80) {
    errors.email = "Enter an email address such as lin@example.com.";
  }

  const seats = Number(values.seats);
  if (values.seats === "" || !Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
    errors.seats = `Choose a whole number of seats from 1 to ${MAX_SEATS}.`;
  }

  return errors;
}

export function hasErrors(errors: RsvpErrors): boolean {
  return Object.keys(errors).length > 0;
}
