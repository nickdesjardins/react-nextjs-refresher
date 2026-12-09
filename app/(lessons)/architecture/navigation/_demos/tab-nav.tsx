"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { cx } from "@/lib/cx";
import { PLAYGROUND_HREF, PLAYGROUND_TABS, tabHref } from "../_lib/playground";
import { PendingHint } from "./pending-hint";
import { usePlaygroundLog } from "./playground-log";

/**
 * The playground's tab bar, rendered by playground/layout.tsx.
 *
 * - useSelectedLayoutSegment() returns the segment one level below the
 *   layout ("inbox", "messages", or null on the overview), which is what an
 *   active tab needs.
 * - onNavigate runs for client navigations only, and preventDefault()
 *   cancels them: one of the replacements for router.events.
 * - <PendingHint> reports useLinkStatus() changes to the playground log.
 *
 * The layout wraps this component in <Suspense>: a dynamic segment below the
 * layout can leave the active segment unknown until request time.
 */

type TabLink = { href: string; label: string; segment: string | null };

const TAB_LINKS: readonly TabLink[] = [
  { href: PLAYGROUND_HREF, label: "Overview", segment: null },
  ...PLAYGROUND_TABS.map((tab) => ({ href: tabHref(tab.id), label: tab.label, segment: tab.id })),
];

const tabClass =
  "inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-semibold underline-offset-4 hover:underline";

export function TabNav() {
  const segment = useSelectedLayoutSegment();
  const log = usePlaygroundLog();
  const [cancelNavigation, setCancelNavigation] = useState(false);

  return (
    <div className="grid gap-3">
      <nav aria-label="Playground pages">
        <ul className="flex flex-wrap gap-2">
          {TAB_LINKS.map((link) => {
            const active = link.segment === segment;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    tabClass,
                    active ? "border-ink bg-ink text-paper" : "border-rule-strong bg-surface text-ink",
                  )}
                  onNavigate={(event) => {
                    if (cancelNavigation) {
                      event.preventDefault();
                      log.log(`onNavigate canceled the navigation to ${link.label}`, "warn");
                      return;
                    }
                    log.log(`onNavigate: navigating to ${link.label}`);
                  }}
                >
                  {link.label}
                  <PendingHint
                    onPendingChange={(pending) =>
                      log.log(
                        pending
                          ? `useLinkStatus: ${link.label} is pending`
                          : `useLinkStatus: ${link.label} is no longer pending`,
                      )
                    }
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <Switch
        label="Cancel navigations from these tabs in onNavigate"
        checked={cancelNavigation}
        onChange={(event) => setCancelNavigation(event.target.checked)}
      />
    </div>
  );
}

/** Suspense fallback: the same links without the active state or handlers. */
export function TabNavFallback() {
  return (
    <nav aria-label="Playground pages">
      <ul className="flex flex-wrap gap-2">
        {TAB_LINKS.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={cx(tabClass, "border-rule-strong bg-surface text-ink")}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
