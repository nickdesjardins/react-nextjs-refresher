import { createContext, use, useMemo, useReducer, type ReactNode } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { Button } from "@/components/ui/button";
import { cartReducer } from "../_lib/cart";

/**
 * Cart contexts for /concurrent#context-performance, in two shapes:
 * - SingleCartProvider: one context holding state and actions together
 * - SplitCartProvider: state and actions in two separate contexts
 * Each can memoize its value or build a fresh object on every render, so the
 * demo's two switches give four combinations.
 *
 * No "use client": only ./cart-demo.tsx (a Client Component) imports this file.
 */

export type CartState = { items: readonly string[] };
export type CartActions = { addItem: () => void; emptyCart: () => void };
type CartValue = CartState & CartActions;

// One context for everything: the shape most apps start with.
const CartContext = createContext<CartValue | null>(null);

// The split shape: state and actions travel separately.
const CartStateContext = createContext<CartState | null>(null);
const CartActionsContext = createContext<CartActions | null>(null);

/*
 * The hooks read whichever shape is above. A real app has one shape; the demo
 * has both so the switch can compare them. Only a provided context can ever
 * change, so also reading the other one costs nothing.
 */

export function useCartState(): CartState {
  const value = use(CartStateContext) ?? use(CartContext);
  if (value === null) throw new Error("useCartState must be used inside a cart provider");
  return value;
}

export function useCartActions(): CartActions {
  const value = use(CartActionsContext) ?? use(CartContext);
  if (value === null) throw new Error("useCartActions must be used inside a cart provider");
  return value;
}

type CartProviderProps = { memoize: boolean; children: ReactNode };

const bump = (renders: number) => renders + 1;

/** One context: every consumer depends on the whole value. */
export function SingleCartProvider({ memoize, children }: CartProviderProps) {
  const [items, dispatch] = useReducer(cartReducer, []);
  // Unrelated state, so the provider can re-render without the cart changing.
  const [, rerender] = useReducer(bump, 0);

  // A new object only when `items` changes. `dispatch` never changes.
  const memoValue = useMemo<CartValue>(
    () => ({
      items,
      addItem: () => dispatch({ type: "add" }),
      emptyCart: () => dispatch({ type: "clear" }),
    }),
    [items],
  );
  // Switch off: a new object, with new functions, on every render.
  const value: CartValue = memoize
    ? memoValue
    : { items, addItem: () => dispatch({ type: "add" }), emptyCart: () => dispatch({ type: "clear" }) };

  return (
    <ProviderFrame shape="One context" onRerender={rerender}>
      <CartContext value={value}>{children}</CartContext>
    </ProviderFrame>
  );
}

/** Two contexts: components that only dispatch don't depend on the items. */
export function SplitCartProvider({ memoize, children }: CartProviderProps) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const [, rerender] = useReducer(bump, 0);

  const memoState = useMemo<CartState>(() => ({ items }), [items]);
  // No dependencies: the actions only use `dispatch`, so this object never changes.
  const memoActions = useMemo<CartActions>(
    () => ({
      addItem: () => dispatch({ type: "add" }),
      emptyCart: () => dispatch({ type: "clear" }),
    }),
    [],
  );
  // Switch off: two new objects on every render. Splitting alone doesn't help.
  const state: CartState = memoize ? memoState : { items };
  const actions: CartActions = memoize
    ? memoActions
    : { addItem: () => dispatch({ type: "add" }), emptyCart: () => dispatch({ type: "clear" }) };

  return (
    <ProviderFrame shape="Two contexts" onRerender={rerender}>
      <CartStateContext value={state}>
        <CartActionsContext value={actions}>{children}</CartActionsContext>
      </CartStateContext>
    </ProviderFrame>
  );
}

/**
 * The provider's own box. The counter here counts the provider's renders.
 * `children` (the consumers) are passed through untouched: when the provider
 * re-renders, they are the same elements as before, so React skips every one
 * that doesn't read a changed context.
 */
function ProviderFrame({ shape, onRerender, children }: { shape: string; onRerender: () => void; children: ReactNode }) {
  return (
    <section aria-label="<CartProvider>" className="rounded-lg border border-rule bg-paper p-3 sm:p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <code className="font-mono text-sm font-bold text-ink">{"<CartProvider>"}</code>
        <span className="text-xs text-ink-3">{shape}</span>
        <CommitCounter />
        <Button size="sm" onClick={onRerender}>
          Re-render the provider
        </Button>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-3">{children}</div>
    </section>
  );
}
