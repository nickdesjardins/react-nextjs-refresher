"use client";

import { usePathname } from "next/navigation";
import { ModuleNavLinks, type NavItem } from "./module-nav-links";

/**
 * Client leaf: the only part of the sidebar that needs the URL.
 *
 * usePathname reads URL data. Under Cache Components, a Client Component
 * that reads URL data on a route with an unknown dynamic segment must sit
 * inside <Suspense>, or `next build` fails. The parent (ModuleNav) provides
 * that boundary, and its fallback is the same list without highlighting.
 */
export function ModuleNavActive({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return <ModuleNavLinks items={items} pathname={pathname} />;
}
