/**
 * Picks which nav href is "current" for a pathname: the longest href that
 * equals the pathname or is a parent path of it. "/architecture" must not be
 * highlighted on "/architecture/rendering" when that page has its own link.
 *
 * @example findActiveHref("/architecture/routing/posts/a", ["/architecture", "/architecture/routing"])
 * // "/architecture/routing"
 */
export function findActiveHref(pathname: string | null, hrefs: readonly string[]): string | null {
  if (!pathname) return null;
  let best: string | null = null;
  for (const href of hrefs) {
    const matches = pathname === href || pathname.startsWith(href.endsWith("/") ? href : `${href}/`);
    if (matches && (best === null || href.length > best.length)) best = href;
  }
  return best;
}
