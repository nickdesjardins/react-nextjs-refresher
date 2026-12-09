/**
 * Cart state for /concurrent#context-performance: a reducer and its actions.
 * Plain module (no React), so the reducer can be tested on its own.
 */

export type CartAction = { type: "add" } | { type: "clear" };

const PRODUCTS = ["Notebook", "Pencil", "Eraser", "Ruler", "Stapler", "Highlighter"] as const;

/** The cart never grows past this, so the demo's list stays short. */
export const MAX_CART_ITEMS = 12;

/** Adds the next product in a fixed cycle, or empties the cart. */
export function cartReducer(items: readonly string[], action: CartAction): readonly string[] {
  switch (action.type) {
    case "add":
      if (items.length >= MAX_CART_ITEMS) return items;
      return [...items, PRODUCTS[items.length % PRODUCTS.length]];
    case "clear":
      return items.length === 0 ? items : [];
  }
}
