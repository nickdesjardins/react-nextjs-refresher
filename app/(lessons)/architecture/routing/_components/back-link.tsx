import Link from "next/link";

/**
 * "Back to the lesson" link for the lab's sub-routes and their special files.
 * No "use client" and no server-only APIs, so error.tsx (a Client Component)
 * can render it as well as the Server Component pages.
 */
export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="text-sm font-semibold text-ink-2 underline decoration-rule-strong underline-offset-4 hover:text-ink hover:decoration-ink"
    >
      {children}
    </Link>
  );
}
