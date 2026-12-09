/**
 * Shared types and the validator for the openMessage Server Action
 * (/architecture/navigation#imperative-navigation). Kept out of actions.ts,
 * which may only export async functions, so the form and the tests can
 * import them.
 */
import { MESSAGES } from "./playground";

export type OpenMessageState = {
  /** Validation message to show under the field, or null. */
  error: string | null;
  /** What the user typed, echoed back as the field's defaultValue. */
  value: string;
};

export const initialOpenMessageState: OpenMessageState = { error: null, value: "" };

const MESSAGE_IDS = MESSAGES.map((message) => message.id);

function listIds(ids: readonly string[]): string {
  return ids.length < 2 ? ids.join("") : `${ids.slice(0, -1).join(", ")} or ${ids.at(-1)}`;
}

export const MESSAGE_ID_HINT = `Type ${listIds(MESSAGE_IDS)}.`;

export type ParsedMessageId = { ok: true; id: string } | { ok: false; error: string; value: string };

/** The action is a public endpoint, so it validates whatever arrives. */
export function parseMessageId(raw: FormDataEntryValue | null): ParsedMessageId {
  const value = typeof raw === "string" ? raw.trim().slice(0, 20) : "";
  if (value === "") return { ok: false, error: `Enter a message number. ${MESSAGE_ID_HINT}`, value };
  if (!MESSAGE_IDS.includes(value)) {
    return { ok: false, error: `There’s no message “${value}”. ${MESSAGE_ID_HINT}`, value };
  }
  return { ok: true, id: value };
}
