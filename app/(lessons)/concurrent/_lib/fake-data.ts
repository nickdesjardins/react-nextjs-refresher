/**
 * Deterministic fake data for the slow lists on /concurrent.
 * Every value is computed from an index, with no randomness, so the server
 * prerender and the browser always agree. Plain module: no React.
 */

const VERBS = ["Fixed", "Added", "Improved", "Removed", "Renamed", "Documented", "Sped up"] as const;
const SUBJECTS = [
  "the date picker",
  "keyboard focus in dialogs",
  "the search index",
  "dark mode contrast",
  "the CSV export",
  "error messages on sign-in",
  "the settings page",
  "image uploads",
  "the billing summary",
  "offline support",
  "the onboarding checklist",
] as const;

export type ChangelogEntry = { version: string; title: string };

/** One changelog entry. Index 1 is the oldest release. */
export function changelogEntry(index: number): ChangelogEntry {
  return {
    version: `1.${index}.0`,
    title: `${VERBS[index % VERBS.length]} ${SUBJECTS[(index * 7) % SUBJECTS.length]}`,
  };
}

const METHODS = ["GET", "POST", "GET", "PUT", "GET", "DELETE"] as const;
const PATHS = ["/api/users", "/api/orders", "/api/cart", "/login", "/search", "/api/products"] as const;
const STATUSES = [200, 200, 201, 200, 304, 404, 200, 500] as const;

/** One line of a fake request log, e.g. "POST /api/orders/7 201 46ms". */
export function logLine(index: number): string {
  const method = METHODS[index % METHODS.length];
  const path = PATHS[(index * 5) % PATHS.length];
  const status = STATUSES[(index * 3) % STATUSES.length];
  const ms = 4 + ((index * 37) % 240);
  return `${method} ${path}/${index} ${status} ${ms}ms`;
}

export type TextPart = { text: string; match: boolean };

/**
 * Splits `text` into matching and non-matching parts for highlighting.
 * Case-insensitive. An empty query returns the text as one non-matching part.
 */
export function splitMatches(text: string, query: string): TextPart[] {
  if (query === "") return [{ text, match: false }];
  const haystack = text.toLowerCase();
  const needle = query.toLowerCase();
  const parts: TextPart[] = [];
  let start = 0;
  let found = haystack.indexOf(needle);
  while (found !== -1) {
    if (found > start) parts.push({ text: text.slice(start, found), match: false });
    parts.push({ text: text.slice(found, found + needle.length), match: true });
    start = found + needle.length;
    found = haystack.indexOf(needle, start);
  }
  if (start < text.length) parts.push({ text: text.slice(start), match: false });
  return parts;
}
