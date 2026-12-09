/**
 * Data and a deliberately slow filter for /hooks#memoization.
 *
 * A plain module: the functions are pure, so they can run during render,
 * inside useMemo, or in a test.
 */

export type Product = { id: string; name: string; starred: boolean };

const ADJECTIVES = [
  "Amber", "Brass", "Cedar", "Copper", "Coral", "Denim", "Ebony", "Flint", "Granite", "Hazel",
  "Indigo", "Ivory", "Jade", "Linen", "Maple", "Marble", "Moss", "Oak", "Olive", "Pewter",
];
const NOUNS = ["lamp", "kettle", "mug", "bowl", "chair", "clock", "vase", "stool", "shelf", "tray"];

/** 40 products, generated from fixed lists so the server and the browser render the same thing. */
export const INITIAL_PRODUCTS: readonly Product[] = ADJECTIVES.flatMap((adjective, index) =>
  [NOUNS[index % NOUNS.length], NOUNS[(index + 5) % NOUNS.length]].map((noun) => ({
    id: `${adjective}-${noun}`.toLowerCase(),
    name: `${adjective} ${noun}`,
    starred: false,
  })),
);

/**
 * About 1 ms of work per product on a fast laptop (roughly 50 ms for the 40
 * products). It scales with CPU speed, so slower devices take longer.
 */
const WORK_ROUNDS = 75_000;

/**
 * Burns CPU the way an expensive matcher would. It counts loop rounds rather
 * than watching the clock, so it never reads the time during render (and fake
 * timers in tests can't make it spin forever). The result feeds the filter's
 * condition, so the engine can't skip the loop, but it is always >= 0 and
 * never changes the outcome.
 */
function expensiveWork(seed: number): number {
  let accumulator = seed;
  for (let round = 0; round < WORK_ROUNDS; round++) {
    accumulator = (accumulator * 1_103_515_245 + 12_345) % 2_147_483_648;
  }
  return accumulator;
}

/**
 * Returns a new array on every call, like any `.filter()`: that is what
 * defeats `memo` when it isn't wrapped in useMemo.
 *
 * An empty query skips the slow matching, so the first render on page load
 * stays fast. The slow path only runs once you type a filter.
 */
export function filterProducts(products: readonly Product[], query: string): Product[] {
  const needle = query.trim().toLowerCase();
  if (needle === "") return products.slice();
  return products.filter(
    (product) => expensiveWork(product.name.length) >= 0 && product.name.toLowerCase().includes(needle),
  );
}

/** Flips one product's star. Returns a new array and leaves the input untouched. */
export function toggleStarred(products: readonly Product[], id: string): Product[] {
  return products.map((product) => (product.id === id ? { ...product, starred: !product.starred } : product));
}
