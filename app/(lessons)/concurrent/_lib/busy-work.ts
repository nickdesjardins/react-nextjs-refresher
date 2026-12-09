/**
 * Deliberately slow, deterministic work for the transition and deferred-value
 * demos on /concurrent.
 *
 * The React docs fake a slow component with a `performance.now()` busy-wait.
 * This project's lint config rejects that: react-hooks/purity treats reading
 * the clock during render as impure. A fixed number of arithmetic rounds is
 * pure instead (same arguments, same result), so it is safe to run while
 * rendering. The price is that the delay depends on the device.
 *
 * Plain module: no React, usable from any component and from tests.
 */

/**
 * Rounds of `slowHash` per slow row. Around half a millisecond on a recent
 * laptop, so 100 rows take a fraction of a second. Strict Mode renders every
 * component twice in development, which doubles the cost there.
 */
export const ROUNDS_PER_ROW = 500_000;

/** Rows in each slow list. */
export const SLOW_ROWS = 100;

/**
 * Runs `rounds` steps of an FNV-1a style hash, starting from `seed`, and
 * returns an unsigned 32-bit number. The rows render the result, so the loop
 * can't be skipped as dead code.
 */
export function slowHash(seed: number, rounds: number): number {
  let hash = (2166136261 ^ seed) >>> 0;
  for (let round = 0; round < rounds; round++) {
    hash ^= round & 0xff;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** The 7-character hex id the slow rows display, e.g. "3fa9c10". */
export function shortHash(hash: number): string {
  return hash.toString(16).padStart(8, "0").slice(0, 7);
}
