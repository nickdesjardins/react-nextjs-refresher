"use client";

import { useEffect, useId, useState } from "react";
import { EventLog, useEventLogStore, type EventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";

/**
 * Live demo for /effects#event-handlers.
 *
 * Client Component: it handles clicks and runs effects.
 *
 * The same "Buy" button twice. Both show a "Purchased" notice:
 * - <ProductWithEffect> shows it from an effect that watches `inCart`, so it
 *   shows it again whenever the effect runs again: after a remount, under
 *   Strict Mode, and when Activity shows the page again.
 * - <ProductWithHandler> shows it from the click handler: once per click.
 *
 * The cart lives in <BuyButtonDemo>, above the products, like a cart saved on
 * a server: it survives a remount of the product components.
 */

const PRODUCT = "Field notebook";
const NOTICE = `Purchased: ${PRODUCT}`;

type ProductProps = { inCart: boolean; onBuy: () => void; notices: EventLogStore };

export function BuyButtonDemo() {
  const effectHeadingId = useId();
  const handlerHeadingId = useId();
  const effectNotices = useEventLogStore();
  const handlerNotices = useEventLogStore();
  const [cart, setCart] = useState({ effect: false, handler: false });
  const [mountKey, setMountKey] = useState(0);

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <section aria-labelledby={effectHeadingId} className="grid content-start gap-3">
          <h4 id={effectHeadingId} className="font-bold text-ink">
            Notice shown by an effect
          </h4>
          <ProductWithEffect
            key={mountKey}
            inCart={cart.effect}
            onBuy={() => setCart((current) => ({ ...current, effect: true }))}
            notices={effectNotices}
          />
          <EventLog store={effectNotices} title="Effect version log" emptyText="No notices yet." />
        </section>
        <section aria-labelledby={handlerHeadingId} className="grid content-start gap-3">
          <h4 id={handlerHeadingId} className="font-bold text-ink">
            Notice shown by the click handler
          </h4>
          <ProductWithHandler
            key={mountKey}
            inCart={cart.handler}
            onBuy={() => setCart((current) => ({ ...current, handler: true }))}
            notices={handlerNotices}
          />
          <EventLog store={handlerNotices} title="Handler version log" emptyText="No notices yet." />
        </section>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => setMountKey((key) => key + 1)}>Remount both products</Button>
        <Button variant="ghost" onClick={() => setCart({ effect: false, handler: false })}>
          Empty both carts
        </Button>
      </div>

      <p className="text-sm text-ink-3">
        In development, Strict Mode runs effects twice, with a cleanup in between, when a component mounts and when you
        come back to this page, so the effect version shows its notice twice each time. A production build shows it
        once.
      </p>
    </div>
  );
}

function ProductWithEffect({ inCart, onBuy, notices }: ProductProps) {
  // Runs because the component rendered with inCart = true, whatever caused
  // that: a click, a remount, or Activity showing the page again.
  useEffect(() => {
    if (!inCart) return;
    notices.log(NOTICE, "success");
    return () => notices.log("Effect cleanup ran", "cleanup");
  }, [inCart, notices]);

  return <ProductCard inCart={inCart} onBuy={onBuy} />;
}

function ProductWithHandler({ inCart, onBuy, notices }: ProductProps) {
  function handleBuy() {
    onBuy();
    notices.log(NOTICE, "success"); // runs once, because the user clicked
  }

  return <ProductCard inCart={inCart} onBuy={handleBuy} />;
}

function ProductCard({ inCart, onBuy }: { inCart: boolean; onBuy: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rule bg-paper px-4 py-3">
      <div>
        <p className="font-bold text-ink">{PRODUCT}</p>
        <p className="text-sm text-ink-3">{inCart ? "In your cart" : "Not in your cart"}</p>
      </div>
      <Button variant="primary" onClick={onBuy} disabled={inCart}>
        Buy the notebook
      </Button>
    </div>
  );
}
