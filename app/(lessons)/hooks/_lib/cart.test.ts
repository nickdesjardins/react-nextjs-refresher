import { describe, expect, it } from "vitest";
import {
  type CartAction,
  type CartState,
  cartReducer,
  COUPON,
  formatAction,
  getTotals,
  initialCart,
  MAX_QUANTITY,
} from "./cart";

/** Runs actions through the reducer, starting from `state`. */
function reduce(actions: CartAction[], state: CartState = initialCart): CartState {
  return actions.reduce(cartReducer, state);
}

/** Freezes a state deeply, so any mutation in the reducer throws (ES modules are strict). */
function deepFreeze(state: CartState): CartState {
  state.lines.forEach((line) => Object.freeze(line));
  Object.freeze(state.lines);
  return Object.freeze(state);
}

// Mug $12 + pen $24 + notebook $9 = $45: above the $40 coupon minimum.
const OVER_MINIMUM: CartAction[] = [
  { type: "added", productId: "mug" },
  { type: "added", productId: "pen" },
  { type: "added", productId: "notebook" },
];

describe("cartReducer: lines", () => {
  it("adds a line, then increments it, up to the maximum quantity", () => {
    const one = reduce([{ type: "added", productId: "mug" }]);
    expect(one.lines).toEqual([{ productId: "mug", quantity: 1 }]);

    const two = cartReducer(one, { type: "added", productId: "mug" });
    expect(two.lines).toEqual([{ productId: "mug", quantity: 2 }]);

    const atMax = reduce(Array<CartAction>(MAX_QUANTITY).fill({ type: "incremented", productId: "mug" }), one);
    expect(atMax.lines[0].quantity).toBe(MAX_QUANTITY);
    // At the cap, both "added" and "incremented" return the very same object.
    expect(cartReducer(atMax, { type: "incremented", productId: "mug" })).toBe(atMax);
    expect(cartReducer(atMax, { type: "added", productId: "mug" })).toBe(atMax);
  });

  it("decrements, and removes a line when its quantity would reach zero", () => {
    const state = reduce([
      { type: "added", productId: "tote" },
      { type: "added", productId: "tote" },
      { type: "decremented", productId: "tote" },
    ]);
    expect(state.lines).toEqual([{ productId: "tote", quantity: 1 }]);
    expect(cartReducer(state, { type: "decremented", productId: "tote" }).lines).toEqual([]);
  });

  it("removes a line, and returns the same state for products that aren't in the cart", () => {
    const state = reduce(OVER_MINIMUM);
    expect(cartReducer(state, { type: "removed", productId: "pen" }).lines.map((l) => l.productId)).toEqual([
      "mug",
      "notebook",
    ]);
    expect(cartReducer(state, { type: "removed", productId: "tote" })).toBe(state);
    expect(cartReducer(state, { type: "incremented", productId: "tote" })).toBe(state);
    expect(cartReducer(state, { type: "decremented", productId: "tote" })).toBe(state);
  });
});

describe("cartReducer: coupon", () => {
  it("rejects empty, unknown and under-minimum codes with a message", () => {
    expect(cartReducer(initialCart, { type: "coupon_applied", code: "  " }).couponMessage).toBe(
      "Enter a code first.",
    );
    expect(cartReducer(initialCart, { type: "coupon_applied", code: "save11" }).couponMessage).toBe(
      "“SAVE11” isn’t a valid code.",
    );
    const small = reduce([{ type: "added", productId: "mug" }, { type: "coupon_applied", code: COUPON.code }]);
    expect(small.coupon).toBeNull();
    expect(small.couponMessage).toMatch(/needs a subtotal of \$40\.00/);
  });

  it("applies a valid code (case and spaces ignored) and discounts 10%", () => {
    const state = reduce([...OVER_MINIMUM, { type: "coupon_applied", code: " save10 " }]);
    expect(state.coupon).toBe("SAVE10");
    expect(state.couponMessage).toBeNull();
    expect(getTotals(state)).toEqual({ itemCount: 3, subtotal: 4500, discount: 450, total: 4050 });
    // Applying it again changes nothing.
    expect(cartReducer(state, { type: "coupon_applied", code: "SAVE10" })).toBe(state);
  });

  it("drops the coupon in the same update when the subtotal falls below the minimum", () => {
    const withCoupon = reduce([...OVER_MINIMUM, { type: "coupon_applied", code: "SAVE10" }]);

    // $45 - $12 = $33: under the minimum, whichever action caused it.
    for (const action of [
      { type: "removed", productId: "mug" },
      { type: "decremented", productId: "mug" },
    ] satisfies CartAction[]) {
      const next = cartReducer(withCoupon, action);
      expect(next.coupon).toBeNull();
      expect(next.couponMessage).toMatch(/SAVE10 was removed/);
    }

    // $45 - $9 = $36 also drops it; adding never does.
    expect(cartReducer(withCoupon, { type: "removed", productId: "notebook" }).coupon).toBeNull();
    expect(cartReducer(withCoupon, { type: "added", productId: "tote" }).coupon).toBe("SAVE10");
  });

  it("removes the coupon on request, and is a no-op without one", () => {
    const withCoupon = reduce([...OVER_MINIMUM, { type: "coupon_applied", code: "SAVE10" }]);
    const removed = cartReducer(withCoupon, { type: "coupon_removed" });
    expect(removed.coupon).toBeNull();
    expect(removed.lines).toBe(withCoupon.lines);
    expect(cartReducer(removed, { type: "coupon_removed" })).toBe(removed);
  });
});

describe("cartReducer: clearing and invariants", () => {
  it("clears lines and coupon together, and returns the same state when already empty", () => {
    const full = reduce([...OVER_MINIMUM, { type: "coupon_applied", code: "SAVE10" }]);
    expect(cartReducer(full, { type: "cleared" })).toEqual(initialCart);
    expect(cartReducer(initialCart, { type: "cleared" })).toBe(initialCart);
  });

  it("never mutates its input and keeps every invariant across a long sequence", () => {
    const sequence: CartAction[] = [
      ...OVER_MINIMUM,
      { type: "coupon_applied", code: "SAVE10" },
      ...Array<CartAction>(8).fill({ type: "incremented", productId: "notebook" }),
      { type: "removed", productId: "pen" },
      { type: "decremented", productId: "mug" },
      ...Array<CartAction>(6).fill({ type: "decremented", productId: "notebook" }),
      { type: "coupon_applied", code: "SAVE10" },
      { type: "added", productId: "tote" },
      { type: "added", productId: "pen" },
      { type: "coupon_applied", code: "SAVE10" },
      { type: "coupon_removed" },
      { type: "cleared" },
    ];

    let state = deepFreeze({ ...initialCart });
    for (const action of sequence) {
      // A frozen input makes any mutation throw.
      state = deepFreeze(cartReducer(state, action));
      for (const line of state.lines) {
        expect(line.quantity).toBeGreaterThanOrEqual(1);
        expect(line.quantity).toBeLessThanOrEqual(MAX_QUANTITY);
      }
      if (state.coupon) expect(getTotals(state).subtotal).toBeGreaterThanOrEqual(COUPON.minimumCents);
      expect(getTotals(state).total).toBeGreaterThanOrEqual(0);
    }
    expect(state).toEqual(initialCart);
  });

  it("formats actions for the log", () => {
    expect(formatAction({ type: "added", productId: "mug" })).toBe('{ type: "added", productId: "mug" }');
    expect(formatAction({ type: "cleared" })).toBe('{ type: "cleared" }');
  });
});
