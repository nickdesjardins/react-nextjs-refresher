/**
 * Deterministic formatting for the demos.
 *
 * No locale or time-zone lookups: the text depends only on the input, so a
 * Server Component renders the same output on every machine, and a Client
 * Component renders the same text on the server pass and in the browser
 * (no hydration mismatch).
 */

export type DateStyle = "short" | "medium" | "long";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Formats an ISO day: "2026-11-18" becomes 11/18/26, Nov 18, 2026 or November 18, 2026. */
export function formatDay(isoDay: string, style: DateStyle = "medium"): string {
  const [year, month, day] = isoDay.split("-").map(Number);
  const monthName = MONTHS[month - 1];
  if (style === "short") return `${month}/${day}/${String(year).slice(-2)}`;
  if (style === "medium") return `${monthName.slice(0, 3)} ${day}, ${year}`;
  return `${monthName} ${day}, ${year}`;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** Formats a timestamp (milliseconds since the epoch) as a UTC clock time, e.g. "14:03:27 UTC". */
export function formatUtcTime(timestamp: number): string {
  const date = new Date(timestamp);
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())} UTC`;
}

/** Formats a whole number with thousands separators, e.g. 48210 becomes "48,210". */
export function formatCount(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
