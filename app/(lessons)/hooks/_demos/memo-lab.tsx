"use client";

import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { Button } from "@/components/ui/button";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { filterProducts, INITIAL_PRODUCTS, type Product, toggleStarred } from "../_lib/products";

/**
 * Live demo for /hooks#memoization. A Client Component: it re-renders on
 * every keystroke, which is the point.
 *
 * MemoLab (the parent) re-renders on every keystroke in either input.
 * ProductList (the child) gets two props: the filtered array and a callback.
 * It can only skip a render when memo is on AND both props are the same
 * objects as last time, which takes all three switches.
 *
 * This project doesn't enable the React Compiler, so nothing is memoized
 * unless the code below does it.
 */

type ProductListProps = {
  products: readonly Product[];
  onToggleStar: (id: string) => void;
};

/** The child. Its <CommitCounter> shows every time it renders. */
function ProductList({ products, onToggleStar }: ProductListProps) {
  return (
    <section aria-label="Product list" className="min-w-0 rounded-lg border border-rule">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-3 py-2">
        <p className="text-sm font-bold text-ink">
          <code className="font-mono">{"<ProductList>"}</code>{" "}
          <span className="font-normal text-ink-3">{products.length} shown</span>
        </p>
        <CommitCounter />
      </header>
      <ul className="max-h-64 divide-y divide-rule overflow-y-auto px-3">
        {products.map((product) => (
          <li key={product.id} className="flex items-center justify-between gap-3 py-1">
            <span className="min-w-0">{product.name}</span>
            <Button
              size="sm"
              variant={product.starred ? "primary" : "ghost"}
              aria-pressed={product.starred}
              aria-label={`Star ${product.name}`}
              onClick={() => onToggleStar(product.id)}
            >
              Star
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Module scope on purpose: memo() returns a new component type, so calling it
// during render would remount the list every time.
const MemoizedProductList = memo(ProductList);

const NOT_SEEN = Symbol("not seen");

/**
 * Counts how many different values it has received, at most one per commit.
 * Remembering the last value it counted keeps Strict Mode's second effect run
 * on mount from counting twice. Writing to the DOM through a ref, from an
 * effect, keeps the counting itself from causing renders.
 */
function ChangeCounter({ value, label }: { value: unknown; label: string }) {
  const count = useRef(0);
  const lastValue = useRef<unknown>(NOT_SEEN);
  const output = useRef<HTMLOutputElement>(null);

  useEffect(() => {
    if (lastValue.current === value) return;
    lastValue.current = value;
    count.current += 1;
    if (output.current) output.current.textContent = String(count.current);
  }, [value]);

  return (
    <span className="inline-flex items-baseline gap-1 rounded-md bg-sunken px-2 py-0.5 text-xs text-ink-2">
      {/* aria-live="off": this changes on every keystroke, too often to announce. */}
      <output ref={output} aria-live="off" aria-label={label} className="font-bold tabular-nums text-ink">
        0
      </output>
      <span aria-hidden="true">{label}</span>
    </span>
  );
}

export function MemoLab() {
  const [note, setNote] = useState("");
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [wrapInMemo, setWrapInMemo] = useState(false);
  const [stableCallback, setStableCallback] = useState(false);
  const [memoizeFilter, setMemoizeFilter] = useState(false);
  const noteId = useId();
  const queryId = useId();

  // Hooks can't be called conditionally, so both versions exist on every
  // render and each switch only picks which one the list receives.

  // Switch 2. useCallback returns the same function until a dependency
  // changes. The updater form means it needs none: it never reads `products`.
  const stableToggleStar = useCallback((id: string) => {
    setProducts((current) => toggleStarred(current, id));
  }, []);
  const inlineToggleStar = (id: string) => setProducts((current) => toggleStarred(current, id));
  const onToggleStar = stableCallback ? stableToggleStar : inlineToggleStar;

  // Switch 3. useMemo keeps the last array until `products` or `query`
  // changes. While the switch is off it returns null, so the slow filter
  // doesn't run twice.
  const memoizedVisible = useMemo(
    () => (memoizeFilter ? filterProducts(products, query) : null),
    [memoizeFilter, products, query],
  );
  const visible = memoizedVisible ?? filterProducts(products, query);

  // Timing: the handler stamps the keystroke and a layout effect reads the
  // clock after the commit. Never in render: render has to stay pure.
  const keystrokeAt = useRef<number | null>(null);
  const timing = useRef<HTMLOutputElement>(null);
  useLayoutEffect(() => {
    const startedAt = keystrokeAt.current;
    if (startedAt === null || !timing.current) return;
    keystrokeAt.current = null;
    timing.current.textContent = `${(performance.now() - startedAt).toFixed(1)} ms`;
  });

  const { hintId: noteHintId } = fieldDescriptionIds(noteId);
  const { hintId: queryHintId } = fieldDescriptionIds(queryId);

  return (
    <div className="grid gap-5">
      <fieldset className="grid gap-2.5">
        <legend className="mb-2 text-sm font-bold text-ink">Optimizations, off by default</legend>
        <Switch label="Wrap the list in memo" checked={wrapInMemo} onChange={(e) => setWrapInMemo(e.target.checked)} />
        <Switch
          label="Stabilize the callback with useCallback"
          checked={stableCallback}
          onChange={(e) => setStableCallback(e.target.checked)}
        />
        <Switch
          label="Memoize the filtered list with useMemo"
          checked={memoizeFilter}
          onChange={(e) => setMemoizeFilter(e.target.checked)}
        />
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Note" htmlFor={noteId} hint="Unrelated state: the list doesn’t use it.">
          <Input
            id={noteId}
            value={note}
            autoComplete="off"
            aria-describedby={noteHintId}
            onChange={(event) => {
              keystrokeAt.current = performance.now();
              setNote(event.target.value);
            }}
          />
        </Field>
        <Field
          label="Filter products"
          htmlFor={queryId}
          hint="Matching is slow on purpose. With text here, every run of the filter adds to the timing."
        >
          <Input
            id={queryId}
            value={query}
            autoComplete="off"
            aria-describedby={queryHintId}
            onChange={(event) => {
              keystrokeAt.current = performance.now();
              setQuery(event.target.value);
            }}
          />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-2">
        <span className="inline-flex items-center gap-2">
          <code className="font-mono text-ink">{"<MemoLab>"}</code>
          <CommitCounter />
        </span>
        <ChangeCounter value={visible} label="filter runs" />
        <span>
          Time to render the last keystroke:{" "}
          <output
            ref={timing}
            aria-live="off"
            aria-label="Time to render the last keystroke"
            className="font-bold tabular-nums text-ink"
          >
            none yet
          </output>
        </span>
      </div>

      {wrapInMemo ? (
        <MemoizedProductList products={visible} onToggleStar={onToggleStar} />
      ) : (
        <ProductList products={visible} onToggleStar={onToggleStar} />
      )}

      <p className="text-sm text-ink-3">
        Turning memo on or off changes the list’s component type, so React remounts the list and its counter starts
        over. Timings cover render and commit. They run higher in development, where Strict Mode renders every
        component twice.
      </p>
    </div>
  );
}
