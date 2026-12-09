import Link from "next/link";
import { modules } from "@/lib/modules";

/** Previous/next page links at the end of a lesson page, in syllabus order. */
export function LessonPager({ href }: { href: string }) {
  const pages = modules.flatMap((module) =>
    module.pages.map((page) => ({ href: page.href, title: page.title, moduleNumber: module.number })),
  );
  const index = pages.findIndex((page) => page.href === href);
  const previous = index > 0 ? pages[index - 1] : null;
  const next = index >= 0 && index < pages.length - 1 ? pages[index + 1] : null;

  return (
    <nav aria-label="Previous and next pages" className="mt-24 grid gap-4 border-t border-rule pt-8 sm:grid-cols-2">
      {previous ? (
        <Link href={previous.href} className="group rounded-lg border border-rule bg-surface px-4 py-3 hover:border-rule-strong">
          <span className="block text-sm text-ink-3">Previous page</span>
          <span className="font-bold text-ink group-hover:underline">{previous.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={next.href}
          className="group rounded-lg border border-rule bg-surface px-4 py-3 text-right hover:border-rule-strong"
        >
          <span className="block text-sm text-ink-3">Next page</span>
          <span className="font-bold text-ink group-hover:underline">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}
