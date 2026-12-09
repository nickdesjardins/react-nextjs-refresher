"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";

/**
 * Turns the server/client boundary outlines on and off.
 *
 * The outlines are pure CSS keyed off <html data-boundaries>. Flipping that
 * attribute in the event handler restyles every outlined region without
 * re-rendering any of them; only this switch re-renders. The root layout
 * persists across navigations, so the choice survives moving between pages.
 */
export function BoundaryToggle() {
  const [visible, setVisible] = useState(true);

  return (
    <Switch
      label="Outline components"
      checked={visible}
      onChange={(event) => {
        const next = event.target.checked;
        setVisible(next);
        document.documentElement.dataset.boundaries = next ? "on" : "off";
      }}
    />
  );
}
