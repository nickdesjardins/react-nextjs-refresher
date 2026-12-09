import { Suspense } from "react";
import { modules } from "@/lib/modules";
import { ModuleNavActive } from "./module-nav-active";
import { ModuleNavLinks, type NavItem } from "./module-nav-links";

/**
 * Sidebar navigation (Server Component).
 *
 * The registry is read on the server and handed to a small Client Component
 * as plain, serializable props. Only the active-link highlight needs the
 * browser, so only that piece is a Client Component.
 */
export function ModuleNav() {
  const items: NavItem[] = modules.map((module) => ({
    number: module.number,
    title: module.navTitle,
    href: module.pages[0].href,
    pages: module.pages.map((page) => ({ href: page.href, title: page.title })),
  }));

  return (
    <nav aria-label="Modules">
      <p className="mb-3 px-2 text-sm font-bold text-ink">Modules</p>
      <Suspense fallback={<ModuleNavLinks items={items} pathname={null} />}>
        <ModuleNavActive items={items} />
      </Suspense>
    </nav>
  );
}
