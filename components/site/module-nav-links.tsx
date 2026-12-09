import Link from "next/link";
import { cx } from "@/lib/cx";
import { findActiveHref } from "@/lib/nav";

export type NavItem = {
  number: number;
  title: string;
  href: string;
  pages: { href: string; title: string }[];
};

const ACTIVE = "bg-surface font-bold text-ink shadow-[inset_3px_0_0_var(--client)]";

/**
 * Presentational module list, shared by the server-rendered fallback (no
 * active link) and the client version (active link from usePathname).
 * No "use client" and no hooks, so it can render in either environment.
 */
export function ModuleNavLinks({ items, pathname }: { items: NavItem[]; pathname: string | null }) {
  const allHrefs = items.flatMap((item) => item.pages.map((page) => page.href));
  const activeHref = findActiveHref(pathname, allHrefs);

  return (
    <ol className="space-y-1">
      {items.map((item) => {
        const multiPage = item.pages.length > 1;
        const moduleActive = item.pages.some((page) => page.href === activeHref);
        const moduleLinkIsCurrent = !multiPage && activeHref === item.href;

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={moduleLinkIsCurrent ? "page" : undefined}
              className={cx(
                "flex items-baseline gap-2.5 rounded-md px-2 py-1.5 text-[0.95rem] leading-snug transition-colors",
                moduleLinkIsCurrent ? ACTIVE : moduleActive ? "font-bold text-ink" : "text-ink-2 hover:bg-sunken hover:text-ink",
              )}
            >
              <span className="w-4 shrink-0 text-right tabular-nums text-ink-3">{item.number}</span>
              <span>{item.title}</span>
            </Link>

            {multiPage ? (
              <ol className="ml-[1.85rem] mt-0.5 space-y-0.5 border-l border-rule pl-2">
                {item.pages.map((page) => (
                  <li key={page.href}>
                    <Link
                      href={page.href}
                      aria-current={activeHref === page.href ? "page" : undefined}
                      className={cx(
                        "block rounded-md px-2 py-1 text-sm transition-colors",
                        activeHref === page.href ? ACTIVE : "text-ink-3 hover:bg-sunken hover:text-ink",
                      )}
                    >
                      {page.title}
                    </Link>
                  </li>
                ))}
              </ol>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
