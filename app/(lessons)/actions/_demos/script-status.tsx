"use client";

import { useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";

/**
 * Client island for /actions#server-actions. It shows who will submit the
 * guestbook form: the browser (no JavaScript yet) or React (after hydration).
 *
 * useSyncExternalStore with a server snapshot of `false` renders the "no
 * JavaScript" text on the server and during hydration, then switches to
 * `true` in the browser. With JavaScript turned off, the server text stays.
 */
const subscribe = () => () => {};

export function ScriptStatus() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
      <Badge tone={hydrated ? "client" : "neutral"}>{hydrated ? "JavaScript running" : "No JavaScript yet"}</Badge>
      <span>
        {hydrated
          ? "React submits the form in the background, with no page load."
          : "The browser posts the form itself and shows the page the server sends back."}
      </span>
    </p>
  );
}
