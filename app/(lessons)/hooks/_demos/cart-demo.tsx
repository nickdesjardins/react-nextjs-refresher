"use client";

import { useId, useReducer, type SubmitEvent } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  type CartAction,
  cartReducer,
  CATALOG,
  COUPON,
  describeCart,
  formatAction,
  formatCents,
  getTotals,
  initialCart,
  MAX_QUANTITY,
  PRODUCTS,
} from "../_lib/cart";

/**
 * Live demo for /hooks#use-reducer. A Client Component: it holds state and
 * handles clicks.
 *
 * The component only describes what happened (`send({ type: "removed", ... })`).
 * Every rule about how the cart changes lives in cartReducer (../_lib/cart.ts).
 */
export function CartDemo() {
  const [cart, dispatch] = useReducer(cartReducer, initialCart);
  const events = useEventLogStore(60);
  const couponId = useId();
  const { hintId } = fieldDescriptionIds(couponId);
  // Derived during render, never stored in state.
  const totals = getTotals(cart);

  function send(action: CartAction) {
    // The reducer is a pure function, so the log can call it to preview the
    // next state. That matches React's result because each event dispatches
    // exactly once, starting from the state this render saw.
    const next = cartReducer(cart, action);
    dispatch(action);
    events.log(`dispatch(${formatAction(action)})`);
    if (next === cart) {
      events.log("Same state object returned: React skips the re-render", "warn");
    } else {
      events.log(`next state: ${describeCart(next)}`, "success");
    }
  }

  function applyCoupon(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    send({ type: "coupon_applied", code: String(new FormData(event.currentTarget).get("code") ?? "") });
  }

  return (
    // grid-cols-1 (minmax(0, 1fr)), not an implicit auto column: a long code
    // typed into the coupon field must not widen the demo on a phone.
    <div className="grid grid-cols-1 gap-5">
      <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
        The <code className="font-mono text-ink">{"<CartDemo>"}</code> component
        <CommitCounter />
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-label="Catalog" className="min-w-0">
          <h4 className="font-bold text-ink">Catalog</h4>
          <ul className="mt-2 divide-y divide-rule">
            {CATALOG.map((product) => (
              <li key={product.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  {product.name} <span className="text-ink-3">{formatCents(product.priceCents)}</span>
                </span>
                <Button
                  size="sm"
                  aria-label={`Add ${product.name}`}
                  onClick={() => send({ type: "added", productId: product.id })}
                >
                  Add
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Cart" className="min-w-0">
          <h4 className="font-bold text-ink">Cart</h4>
          {cart.lines.length === 0 ? (
            <p className="mt-2 text-ink-3">Your cart is empty.</p>
          ) : (
            <ul className="mt-2 divide-y divide-rule">
              {cart.lines.map((line) => {
                const product = PRODUCTS[line.productId];
                return (
                  <li key={line.productId} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
                    <span className="min-w-0">{product.name}</span>
                    <span className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`One fewer ${product.name}`}
                        onClick={() => send({ type: "decremented", productId: line.productId })}
                      >
                        −
                      </Button>
                      <output className="w-6 text-center tabular-nums" aria-label={`Quantity of ${product.name}`}>
                        {line.quantity}
                      </output>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`One more ${product.name}`}
                        onClick={() => send({ type: "incremented", productId: line.productId })}
                      >
                        +
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => send({ type: "removed", productId: line.productId })}
                      >
                        Remove
                      </Button>
                      <span className="w-16 text-right tabular-nums">
                        {formatCents(product.priceCents * line.quantity)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-1 text-xs text-ink-3">Up to {MAX_QUANTITY} of each product.</p>

          <form onSubmit={applyCoupon} className="mt-4 flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1">
              <Field
                label="Coupon code"
                htmlFor={couponId}
                hint={`Try ${COUPON.code}: ${COUPON.percentOff}% off a subtotal of ${formatCents(COUPON.minimumCents)} or more.`}
              >
                <Input id={couponId} name="code" autoComplete="off" aria-describedby={hintId} />
              </Field>
            </div>
            <Button type="submit">Apply the code</Button>
          </form>
          <p aria-live="polite" className="mt-2 min-h-6 break-words text-sm font-semibold text-ink">
            {cart.couponMessage}
          </p>

          <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
            <dt className="text-ink-2">Items</dt>
            <dd className="text-right tabular-nums">{totals.itemCount}</dd>
            <dt className="text-ink-2">Subtotal</dt>
            <dd className="text-right tabular-nums">{formatCents(totals.subtotal)}</dd>
            <dt className="text-ink-2">Discount{cart.coupon ? ` (${cart.coupon})` : ""}</dt>
            <dd className="text-right tabular-nums">−{formatCents(totals.discount)}</dd>
            <dt className="font-bold text-ink">Total</dt>
            <dd className="text-right font-bold tabular-nums text-ink">
              <output aria-label="Total">{formatCents(totals.total)}</output>
            </dd>
          </dl>

          <div className="mt-4 flex flex-wrap gap-2">
            {cart.coupon ? (
              <Button size="sm" variant="ghost" onClick={() => send({ type: "coupon_removed" })}>
                Remove the coupon
              </Button>
            ) : null}
            <Button size="sm" variant="danger" onClick={() => send({ type: "cleared" })}>
              Clear the cart
            </Button>
          </div>
        </section>
      </div>

      <EventLog store={events} title="Dispatched actions" emptyText="Add something to the cart." />
    </div>
  );
}
