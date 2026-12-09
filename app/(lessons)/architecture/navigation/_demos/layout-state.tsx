"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Layout-level state for /architecture/navigation#persistent-layouts.
 *
 * Rendered by playground/layout.tsx. Moving between the playground's pages
 * swaps only the page below the layout, so this component is never
 * unmounted and its state never resets. Only a full reload clears it.
 */
export function LayoutState() {
  const [count, setCount] = useState(0);
  const [note, setNote] = useState("");
  const noteId = useId();

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <output aria-label="Layout counter" className="text-3xl font-extrabold tabular-nums text-ink">
          {count}
        </output>
        <Button onClick={() => setCount((c) => c + 1)}>Add one to the layout counter</Button>
      </div>
      <div className="grid gap-1.5">
        <label htmlFor={noteId} className="text-sm font-semibold text-ink">
          Layout note
        </label>
        <Input
          id={noteId}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Type something, then switch tabs"
        />
      </div>
    </div>
  );
}
