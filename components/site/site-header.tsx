import Link from "next/link";
import { BoundaryToggle } from "./boundary-toggle";

/**
 * Site header (Server Component). It renders once in the root layout and
 * persists across navigations. The only interactive piece, the toggle, is a
 * Client Component island.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-14 w-full max-w-360 items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="text-[0.98rem] font-extrabold tracking-[-0.01em] text-ink">
          React &amp; Next.js Refresher
        </Link>
        <div className="flex items-center gap-5">
          <ul aria-label="Color legend" className="hidden items-center gap-3 text-xs text-ink-2 md:flex">
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-3 rounded-sm border-[1.5px] border-server bg-server-wash" />
              Server Component
            </li>
            <li className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-3 rounded-sm border-[1.5px] border-dashed border-client bg-client-wash"
              />
              Client Component
            </li>
          </ul>
          <BoundaryToggle />
        </div>
      </div>
    </header>
  );
}
