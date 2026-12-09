/**
 * Pure helpers for the URL state used on /architecture/navigation.
 *
 * Three demos on the page write to the same query string (`q` and `sort` for
 * the filter, `step` for the router lab, `ref` for the hooks readout), so
 * every update starts from the current query and changes only its own keys.
 */
import { DEFAULT_SORT, isSortOrder, type SortOrder } from "./navigation-apis";

/** The shape Next passes to a page as `await searchParams`. */
export type SearchParamsRecord = Record<string, string | string[] | undefined>;

export const MAX_QUERY_LENGTH = 60;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Reads `?q=` and `&sort=` defensively: the URL is user input. */
export function readFilter(params: SearchParamsRecord): { q: string; sort: SortOrder } {
  const q = (first(params.q) ?? "").slice(0, MAX_QUERY_LENGTH);
  const sort = first(params.sort);
  return { q, sort: isSortOrder(sort) ? sort : DEFAULT_SORT };
}

/** Values to write into the URL. `null` (or an empty string) removes the key. */
export type ParamUpdates = Record<string, string | null>;

/**
 * Builds `pathname?query` from the current query string and some updates.
 * Other keys are kept in their original order. Returns the bare pathname when
 * nothing is left, so the URL doesn't end in a lone "?".
 */
export function buildHref(pathname: string, currentSearch: string, updates: ParamUpdates): string {
  const params = new URLSearchParams(currentSearch);
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === "") params.delete(key);
    else params.set(key, value);
  }
  const query = params.toString();
  return query === "" ? pathname : `${pathname}?${query}`;
}

/**
 * The filter's updates. Default values are removed to keep shared links
 * short. The query is written as typed (spaces included), so the input and
 * the URL never disagree.
 */
export function filterUpdates(q: string, sort: SortOrder): ParamUpdates {
  const capped = q.slice(0, MAX_QUERY_LENGTH);
  return { q: capped === "" ? null : capped, sort: sort === DEFAULT_SORT ? null : sort };
}

/** `?step=` for the router lab: a whole number from 0 to 999, else 0. */
export function parseStep(value: string | null): number {
  if (value === null || !/^\d{1,3}$/.test(value)) return 0;
  return Number(value);
}
