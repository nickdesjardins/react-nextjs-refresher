/**
 * Global not-found UI. Rendered for URLs that match no route, and for
 * notFound() calls that no closer not-found.tsx handles.
 * Must stay deterministic: it is prerendered into the static shell.
 */
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-360 px-5 py-24 sm:px-8">
      <p className="text-sm text-ink-3">404</p>
      <h1 className="mt-2 text-[clamp(2.2rem,5vw,3.4rem)] font-extrabold leading-tight tracking-[-0.025em] text-ink">
        There is no page at this address.
      </h1>
      <p className="mt-4 max-w-[52ch] text-lg text-ink-2">
        The link may be outdated, or the address may have a typo. The home page lists every module.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center rounded-md bg-ink px-5 font-bold text-paper hover:bg-ink-2"
      >
        Go to the home page
      </Link>
    </div>
  );
}
