"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type TabItem = {
  /** Stable key, unique within the tabs. */
  id: string;
  label: string;
  /** Already-rendered content. Server Components arrive here as their output. */
  panel: ReactNode;
};

export type TabsProps = {
  /** Accessible name of the tab list. */
  label: string;
  items: readonly TabItem[];
};

/**
 * A client shell for server-rendered panels.
 *
 * Tabs owns one piece of state, the selected tab, and never imports what it
 * shows: the panels come in through the `items` prop, already rendered. A
 * Server Component can fill them with async Server Components, and their code
 * stays on the server.
 *
 * Every panel stays mounted; the inactive ones get the `hidden` attribute.
 * Switching tabs only changes which one is visible, so it's instant and
 * sends no request.
 *
 * Keyboard support follows the ARIA tabs pattern: Left and Right arrows move
 * between tabs, Home and End jump to the first and last, and Tab moves into
 * the open panel.
 */
export function Tabs({ label, items }: TabsProps) {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const baseId = useId();
  const tabId = (id: string) => `${baseId}-tab-${id}`;
  const panelId = (id: string) => `${baseId}-panel-${id}`;

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = nextTabIndex(event.key, index, items.length);
    if (next === null) return;
    event.preventDefault();
    setActiveId(items[next].id);
    // Move focus with the selection (roving tabindex).
    const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs?.[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-1 border-b border-rule">
        {items.map((item, index) => {
          const selected = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={tabId(item.id)}
              aria-selected={selected}
              aria-controls={panelId(item.id)}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cx(
                "-mb-px border-b-2 px-3 py-2 text-sm font-semibold transition-colors",
                selected ? "border-ink text-ink" : "border-transparent text-ink-2 hover:text-ink",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={panelId(item.id)}
          aria-labelledby={tabId(item.id)}
          hidden={item.id !== activeId}
          tabIndex={0}
          className="pt-4"
        >
          {item.panel}
        </div>
      ))}
    </div>
  );
}

/** The tab a key moves to, or null for keys the tabs don't handle. Wraps around at both ends. */
export function nextTabIndex(key: string, index: number, count: number): number | null {
  switch (key) {
    case "ArrowRight":
      return (index + 1) % count;
    case "ArrowLeft":
      return (index - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}
