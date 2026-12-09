"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { describePath } from "../_lib/playground";
import {
  getDocumentLoadedAt,
  getServerDocumentLoadedAt,
  getServerVisits,
  getVisits,
  recordVisit,
  subscribeToNothing,
  subscribeToVisits,
} from "../_lib/session-store";

/**
 * Evidence for /architecture/navigation#link-and-prefetching: does a
 * navigation keep the page's JavaScript running, or load a new document?
 *
 * - "Document loaded at" reads performance.timeOrigin, which only changes
 *   when the browser loads a new document.
 * - The page list is a module-level array (../_lib/session-store.ts). It
 *   keeps growing across <Link> navigations and starts over after a reload.
 *
 * Both come from browser-only values, so they go through
 * useSyncExternalStore with a server snapshot: the server renders the
 * placeholder and the browser fills in the real values after hydration.
 */

/**
 * Adds the current page to the module-level list whenever it is shown.
 * Pages hidden by <Activity> run this effect again when they are shown.
 * Wrap it in <Suspense>: usePathname() can need it below dynamic segments.
 */
export function VisitRecorder() {
  const pathname = usePathname();
  useEffect(() => {
    recordVisit(describePath(pathname));
  }, [pathname]);
  return null;
}

export function SessionPanel({ compact = false }: { compact?: boolean }) {
  const loadedAt = useSyncExternalStore(subscribeToNothing, getDocumentLoadedAt, getServerDocumentLoadedAt);
  const visits = useSyncExternalStore(subscribeToVisits, getVisits, getServerVisits);

  if (compact) {
    return (
      <p className="text-sm text-ink-2">
        This document loaded at{" "}
        <output aria-label="Document loaded at" className="font-mono font-semibold tabular-nums text-client-ink">
          {loadedAt ?? "…"}
        </output>
        . Pages shown since then:{" "}
        <output aria-label="Pages shown in this document" className="font-semibold text-ink">
          {visits.length}
        </output>
        .
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-ink-2">
        <span>This document loaded at</span>
        <output aria-label="Document loaded at" className="font-mono text-lg font-bold tabular-nums text-client-ink">
          {loadedAt ?? "…"}
        </output>
      </p>
      <div>
        <p className="text-sm font-semibold text-ink">Pages shown in this document, from a module-level array</p>
        {visits.length === 0 ? (
          <p className="mt-1 text-sm text-ink-3">Nothing recorded yet.</p>
        ) : (
          <ol aria-label="Pages shown in this document" className="mt-1 list-decimal space-y-0.5 pl-6 text-sm text-ink-2">
            {visits.map((visit) => (
              <li key={visit.id}>{visit.label}</li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
