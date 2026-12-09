"use client";

import { useSyncExternalStore } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { prefersDarkStore, prefersReducedMotionStore, type MediaQueryStore } from "../_lib/media-query-store";
import { onlineStore } from "../_lib/online-store";
import { windowSizeStore, type WindowSize } from "../_lib/window-size-store";

/**
 * Live demo for /effects#external-stores.
 *
 * Client Component: it reads browser APIs, which only exist in the browser.
 * Each row is its own component with its own useSyncExternalStore call, so
 * a change in one store re-renders that row only (watch the render counts).
 *
 * The "Server snapshot" column calls each store's getServerSnapshot: that is
 * what the prerendered HTML shows, and what React renders while hydrating.
 */
export function BrowserReadouts() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Browser values read with useSyncExternalStore</caption>
        <thead>
          <tr className="border-b border-rule-strong text-ink-3">
            <th scope="col" className="py-2 pr-4 font-semibold">
              Value
            </th>
            <th scope="col" className="py-2 pr-4 font-semibold">
              Server snapshot
            </th>
            <th scope="col" className="py-2 pr-4 font-semibold">
              Live value
            </th>
            <th scope="col" className="py-2 font-semibold">
              Row renders
            </th>
          </tr>
        </thead>
        <tbody>
          <OnlineRow />
          <MediaQueryRow label="Prefers dark colors" store={prefersDarkStore} />
          <MediaQueryRow label="Prefers reduced motion" store={prefersReducedMotionStore} />
          <WindowSizeRow />
        </tbody>
      </table>
    </div>
  );
}

function OnlineRow() {
  const online = useSyncExternalStore(onlineStore.subscribe, onlineStore.getSnapshot, onlineStore.getServerSnapshot);
  return (
    <Row
      label="Network status"
      server={formatOnline(onlineStore.getServerSnapshot())}
      live={formatOnline(online)}
    />
  );
}

function MediaQueryRow({ label, store }: { label: string; store: MediaQueryStore }) {
  const matches = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return <Row label={label} server={formatYesNo(store.getServerSnapshot())} live={formatYesNo(matches)} />;
}

function WindowSizeRow() {
  // getSnapshot returns a cached object, so this row re-renders only when
  // the size really changes. The server snapshot is null: no window there.
  const size = useSyncExternalStore<WindowSize | null>(
    windowSizeStore.subscribe,
    windowSizeStore.getSnapshot,
    windowSizeStore.getServerSnapshot,
  );
  return <Row label="Window size" server={formatSize(windowSizeStore.getServerSnapshot())} live={formatSize(size)} />;
}

function Row({ label, server, live }: { label: string; server: string; live: string }) {
  return (
    <tr className="border-b border-rule last:border-b-0">
      <th scope="row" className="py-2.5 pr-4 font-semibold text-ink">
        {label}
      </th>
      <td className="py-2.5 pr-4 text-ink-3">{server}</td>
      <td className="py-2.5 pr-4 font-mono font-bold tabular-nums text-ink">{live}</td>
      <td className="py-2.5">
        <CommitCounter />
      </td>
    </tr>
  );
}

function formatOnline(online: boolean) {
  return online ? "online" : "offline";
}

function formatYesNo(value: boolean) {
  return value ? "yes" : "no";
}

function formatSize(size: WindowSize | null) {
  return size === null ? "unknown" : `${size.width} × ${size.height}`;
}
