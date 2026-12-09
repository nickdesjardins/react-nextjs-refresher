"use client";

import { useState, type ReactNode } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SingleCartProvider, SplitCartProvider, useCartActions, useCartState } from "./cart-context";

/**
 * Live demo for /concurrent#context-performance.
 *
 * Three consumers sit inside a cart provider, each with a render counter:
 * - <CartCount> reads the state
 * - <CartButtons> reads only the actions
 * - <ProductBlurb> reads nothing
 * Two buttons change things: "Add an item" changes the cart, "Re-render the
 * provider" re-renders the provider without changing it. The switches pick
 * the provider's shape (one or two contexts) and whether it memoizes values.
 */
export function CartDemo() {
  const [memoize, setMemoize] = useState(false);
  const [split, setSplit] = useState(false);
  const Provider = split ? SplitCartProvider : SingleCartProvider;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Switch label="Memoize the value" checked={memoize} onChange={(event) => setMemoize(event.target.checked)} />
        <Switch
          label="Split into two contexts"
          checked={split}
          onChange={(event) => setSplit(event.target.checked)}
        />
      </div>
      <p className="text-sm text-ink-3">Changing a switch starts the demo over, so every counter goes back to 1.</p>

      {/* The key gives each combination a fresh provider and fresh counters. */}
      <Provider key={`${memoize}-${split}`} memoize={memoize}>
        <CartCount />
        <CartButtons />
        <ProductBlurb />
      </Provider>
    </div>
  );
}

function CartCount() {
  const { items } = useCartState();
  return (
    <ConsumerBox name="CartCount" reads={<code className="inline-code">useCartState()</code>}>
      <output aria-label="Items in the cart" className="text-2xl font-extrabold tabular-nums text-ink">
        {items.length}
      </output>
      <p className="text-sm text-ink-3">{items.length === 0 ? "The cart is empty." : items.join(", ")}</p>
    </ConsumerBox>
  );
}

function CartButtons() {
  const { addItem, emptyCart } = useCartActions();
  return (
    <ConsumerBox name="CartButtons" reads={<code className="inline-code">useCartActions()</code>}>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={addItem}>
          Add an item
        </Button>
        <Button size="sm" variant="ghost" onClick={emptyCart}>
          Empty the cart
        </Button>
      </div>
    </ConsumerBox>
  );
}

function ProductBlurb() {
  return (
    <ConsumerBox name="ProductBlurb" reads="no context">
      <p className="text-sm text-ink-2">A pocket notebook with 120 dotted pages.</p>
    </ConsumerBox>
  );
}

function ConsumerBox({ name, reads, children }: { name: string; reads: ReactNode; children: ReactNode }) {
  return (
    <section
      aria-label={`<${name}>`}
      className="grid min-w-0 content-start gap-2 rounded-lg border border-rule bg-surface p-3"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <code className="font-mono text-sm font-bold text-ink">{`<${name}>`}</code>
        <CommitCounter />
      </div>
      <p className="text-xs text-ink-3">Reads {reads}</p>
      {children}
    </section>
  );
}
