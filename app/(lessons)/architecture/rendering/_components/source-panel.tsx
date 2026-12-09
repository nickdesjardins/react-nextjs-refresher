import { readFileSync } from "node:fs";
import path from "node:path";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";

/** Repo-relative path of the client island this panel prints. */
export const ISLAND_FILE = "app/(lessons)/architecture/rendering/_demos/counter-island.tsx";

/**
 * Server Component for /architecture/rendering#server-by-default.
 *
 * No "use client", so it runs only on the server, and none of its code
 * reaches the browser: not node:fs, not the file it reads, not Shiki (which
 * <CodeBlock> runs through lib/highlight.ts). The browser receives HTML.
 *
 * readFileSync is a synchronous, predictable read, so it runs during the
 * prerender and its result becomes part of the static shell. An
 * `await readFile()` here would count as uncached data instead, and would
 * need "use cache" or a <Suspense> boundary above it.
 */
export function SourcePanel() {
  const source = readFileSync(path.join(process.cwd(), ISLAND_FILE), "utf8");
  const lineCount = source.trimEnd().split(/\r?\n/).length;

  return (
    <div className="grid gap-3">
      <p className="text-sm text-ink-2">
        The server read this file with <Code>node:fs</Code> ({lineCount} lines) and highlighted it with Shiki while
        it prerendered the page. Neither step ships to the browser: this panel arrives as finished HTML.
      </p>
      <div
        role="region"
        aria-label="Source of counter-island.tsx"
        tabIndex={0}
        className="max-h-96 overflow-y-auto rounded-lg"
      >
        <CodeBlock code={source} title={ISLAND_FILE} />
      </div>
    </div>
  );
}
