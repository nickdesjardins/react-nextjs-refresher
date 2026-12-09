/**
 * Cart state for /hooks#use-reducer.
 *
 * A plain module (no "use client"): the reducer is a pure function, so the
 * demo component and the unit tests import exactly the same code.
 *
 * - Every way the cart can change is one member of the CartAction union.
 * - Every change to `lines` goes through withLines(), so the coupon rule lives
 *   in one place instead of in every event handler.
 * - Totals are derived from the state with getTotals(), never stored.
 * - An action that changes nothing returns the same state object, which lets
 *   React skip the re-render.
 */

export type ProductId = "mug" | "notebook" | "pen" | "tote";

export type Product = { id: ProductId; name: string; priceCents: number };

export const PRODUCTS: Record<ProductId, Product> = {
  mug: { id: "mug", name: "Enamel mug", priceCents: 1200 },
  notebook: { id: "notebook", name: "Dot-grid notebook", priceCents: 900 },
  pen: { id: "pen", name: "Brass pen", priceCents: 2400 },
  tote: { id: "tote", name: "Canvas tote", priceCents: 1800 },
};

export const CATALOG: readonly Product[] = Object.values(PRODUCTS);

export const MAX_QUANTITY = 5;

export const COUPON = { code: "SAVE10", percentOff: 10, minimumCents: 4000 } as const;

export type CartLine = { productId: ProductId; quantity: number };

export type CartState = {
  lines: readonly CartLine[];
  coupon: typeof COUPON.code | null;
  /** Feedback about the coupon: why a code was rejected, or why it was removed. */
  couponMessage: string | null;
};

/** Actions describe what happened (past tense), not which field to set. */
export type CartAction =
  | { type: "added"; productId: ProductId }
  | { type: "incremented"; productId: ProductId }
  | { type: "decremented"; productId: ProductId }
  | { type: "removed"; productId: ProductId }
  | { type: "coupon_applied"; code: string }
  | { type: "coupon_removed" }
  | { type: "cleared" };

export const initialCart: CartState = { lines: [], coupon: null, couponMessage: null };

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function subtotalCents(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + PRODUCTS[line.productId].priceCents * line.quantity, 0);
}

/** Derived values: computed from the state on every render, so they can't drift. */
export function getTotals(state: CartState) {
  const subtotal = subtotalCents(state.lines);
  const discount = state.coupon ? Math.round((subtotal * COUPON.percentOff) / 100) : 0;
  const itemCount = state.lines.reduce((count, line) => count + line.quantity, 0);
  return { itemCount, subtotal, discount, total: subtotal - discount };
}

function findLine(lines: readonly CartLine[], productId: ProductId): CartLine | undefined {
  return lines.find((line) => line.productId === productId);
}

function setQuantity(lines: readonly CartLine[], productId: ProductId, quantity: number): CartLine[] {
  return lines.map((line) => (line.productId === productId ? { ...line, quantity } : line));
}

/** Returns the same array when the product isn't in the cart. */
function without(lines: readonly CartLine[], productId: ProductId): readonly CartLine[] {
  return findLine(lines, productId) ? lines.filter((line) => line.productId !== productId) : lines;
}

/**
 * The one place where the lines and the coupon change together: if the new
 * lines drop the subtotal under the coupon's minimum, the coupon goes too.
 */
function withLines(state: CartState, lines: readonly CartLine[]): CartState {
  if (lines === state.lines) return state;
  if (state.coupon !== null && subtotalCents(lines) < COUPON.minimumCents) {
    return {
      lines,
      coupon: null,
      couponMessage: `${COUPON.code} was removed: the subtotal fell below ${formatCents(COUPON.minimumCents)}.`,
    };
  }
  return { ...state, lines };
}

/** One more of a product, up to MAX_QUANTITY. `addIfMissing` decides what a missing line means. */
function addOne(state: CartState, productId: ProductId, addIfMissing: boolean): CartState {
  const line = findLine(state.lines, productId);
  if (!line) {
    return addIfMissing ? withLines(state, [...state.lines, { productId, quantity: 1 }]) : state;
  }
  if (line.quantity >= MAX_QUANTITY) return state;
  return withLines(state, setQuantity(state.lines, productId, line.quantity + 1));
}

/** A pure function of (state, action): no mutation, no side effects, no clock. */
export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "added":
      return addOne(state, action.productId, true);
    case "incremented":
      return addOne(state, action.productId, false);
    case "decremented": {
      const line = findLine(state.lines, action.productId);
      if (!line) return state;
      return withLines(
        state,
        line.quantity === 1
          ? without(state.lines, action.productId)
          : setQuantity(state.lines, action.productId, line.quantity - 1),
      );
    }
    case "removed":
      return withLines(state, without(state.lines, action.productId));
    case "coupon_applied": {
      const code = action.code.trim().toUpperCase();
      if (code === "") return { ...state, couponMessage: "Enter a code first." };
      if (code !== COUPON.code) return { ...state, couponMessage: `“${code}” isn’t a valid code.` };
      if (state.coupon === COUPON.code) return state;
      if (subtotalCents(state.lines) < COUPON.minimumCents) {
        return {
          ...state,
          couponMessage: `${COUPON.code} needs a subtotal of ${formatCents(COUPON.minimumCents)} or more.`,
        };
      }
      return { ...state, coupon: COUPON.code, couponMessage: null };
    }
    case "coupon_removed":
      if (state.coupon === null && state.couponMessage === null) return state;
      return { ...state, coupon: null, couponMessage: null };
    case "cleared":
      if (state.lines.length === 0 && state.coupon === null && state.couponMessage === null) return state;
      return initialCart;
    default: {
      // Exhaustiveness check: add a member to CartAction without a case above
      // and this assignment stops compiling.
      const unhandled: never = action;
      throw new Error(`Unhandled cart action: ${JSON.stringify(unhandled)}`);
    }
  }
}

/** `{ type: "added", productId: "mug" }`, for the action log. */
export function formatAction(action: CartAction): string {
  const fields = Object.entries(action).map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
  return `{ ${fields.join(", ")} }`;
}

/** A one-line summary of a state, for the action log. */
export function describeCart(state: CartState): string {
  const { itemCount, subtotal, total } = getTotals(state);
  const lines = state.lines.map((line) => `${line.productId} ×${line.quantity}`).join(", ") || "empty";
  const coupon = state.coupon ?? "no coupon";
  const items = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  return `lines [${lines}], ${items}, subtotal ${formatCents(subtotal)}, ${coupon}, total ${formatCents(total)}`;
}
