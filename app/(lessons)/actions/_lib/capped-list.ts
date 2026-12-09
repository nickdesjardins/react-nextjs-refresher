/**
 * The demo store lives in server memory, so every list on /actions has a
 * maximum length. This helper keeps that rule in one tested place.
 */

/** Returns a new array with `item` appended, keeping only the newest `limit` items. */
export function appendCapped<T>(list: readonly T[], item: T, limit: number): T[] {
  return [...list, item].slice(-limit);
}
