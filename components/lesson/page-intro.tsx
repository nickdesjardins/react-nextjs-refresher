import type { ModuleEntry, ModulePage } from "@/lib/modules/types";
import { FilePath } from "./file-path";

export type ReadFirstEntry = {
  /** Repo-relative path. */
  path: string;
  /** Why this file is worth reading. */
  why: string;
};

export type PageIntroProps = {
  module: ModuleEntry;
  page: ModulePage;
  /** The 2–4 source files that teach the most on this page. */
  readFirst?: ReadFirstEntry[];
};

/**
 * Top of every lesson page: where you are in the syllabus, the page title and
 * summary, the APIs covered, the files to read, and an on-page table of contents.
 */
export function PageIntro({ module, page, readFirst = [] }: PageIntroProps) {
  const apis = page.apis ?? module.apis;
  const multiPage = module.pages.length > 1;
  const pageIndex = module.pages.findIndex((candidate) => candidate.href === page.href);

  return (
    <header className="pb-2">
      <p className="text-sm text-ink-3">
        Module {module.number}
        {multiPage ? `, page ${pageIndex + 1} of ${module.pages.length}: ${module.title}` : ""}
      </p>
      <h1 className="mt-2 text-[clamp(2.1rem,4.4vw,3.15rem)] font-extrabold leading-[1.06] tracking-[-0.022em] text-ink">
        {page.title}
      </h1>
      <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-2">{page.summary}</p>

      <ul className="mt-5 flex flex-wrap gap-2" aria-label="APIs covered">
        {apis.map((api) => (
          <li key={api}>
            <code className="inline-block rounded-md border border-rule bg-surface px-2 py-0.5 font-mono text-[0.8rem] text-ink">
              {api}
            </code>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <nav aria-label="On this page">
          <p className="font-bold text-ink">On this page</p>
          <ol className="mt-2 space-y-1 text-[0.95rem]">
            {page.lessons.map((lesson, index) => (
              <li key={lesson.id} className="flex gap-2">
                <span className="w-5 shrink-0 text-right tabular-nums text-ink-3">{index + 1}</span>
                <a href={`#${lesson.id}`} className="text-ink-2 underline-offset-4 hover:text-ink hover:underline">
                  {lesson.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {readFirst.length > 0 ? (
          <div>
            <p className="font-bold text-ink">Read these files first</p>
            <ul className="mt-2 space-y-2.5 text-[0.95rem]">
              {readFirst.map((entry) => (
                <li key={entry.path}>
                  <FilePath path={entry.path} />
                  <p className="text-sm text-ink-3">{entry.why}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </header>
  );
}
