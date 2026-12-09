// @vitest-environment node
/**
 * Integrity checks across every lesson page. Each check guards a promise the
 * app makes to the reader, which no single module's tests can see:
 *
 * - "Read the code: <path>" under a demo, and "Read these files first", name
 *   files that exist.
 * - In-app links to a lesson anchor (/route#lesson-id) land on a real lesson.
 * - Every lesson in the registry is rendered, exactly once.
 * - Lesson code has no hard-coded DOM ids. With Cache Components, pages you
 *   leave stay in the DOM (hidden by <Activity>), so two pages could render
 *   the same id at once. useId() avoids that.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { modules } from "./modules";

const ROOT = path.resolve(__dirname, "..");
const LESSONS_DIR = path.join(ROOT, "app", "(lessons)");

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return listSourceFiles(full);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

function relative(file: string): string {
  return path.relative(ROOT, file).split(path.sep).join("/");
}

/** Removes template literals (code snippets), so example code isn't checked as app code. */
function withoutTemplateLiterals(source: string): string {
  return source.replace(/`(?:\\[\s\S]|[^`\\])*`/g, "``");
}

const appFiles = listSourceFiles(path.join(ROOT, "app"));
const lessonFiles = appFiles.filter((file) => file.startsWith(LESSONS_DIR));
const sources = new Map(appFiles.map((file) => [file, readFileSync(file, "utf8")]));

const registryAnchors = new Set(
  modules.flatMap((module) => module.pages.flatMap((page) => page.lessons.map((lesson) => `${page.href}#${lesson.id}`))),
);
const registryHrefs = new Set(modules.flatMap((module) => module.pages.map((page) => page.href)));

describe("lesson content integrity", () => {
  it("names only files that exist under demos and in Read these files first", () => {
    const missing: string[] = [];

    for (const file of lessonFiles) {
      const source = withoutTemplateLiterals(sources.get(file) ?? "");
      const named: string[] = [];

      // <Demo file="a" /> and <Demo file={["a", "b"]} />
      for (const match of source.matchAll(/\bfile="([^"]+)"/g)) named.push(match[1]);
      for (const match of source.matchAll(/\bfile=\{\[([^\]]*)\]\}/g)) {
        for (const item of match[1].matchAll(/"([^"]+)"/g)) named.push(item[1]);
      }
      // <PageIntro readFirst={[{ path: "a", why: "..." }]} />
      for (const block of source.matchAll(/readFirst=\{\[([\s\S]*?)\]\}/g)) {
        for (const item of block[1].matchAll(/path:\s*"([^"]+)"/g)) named.push(item[1]);
      }

      for (const target of named) {
        if (!existsSync(path.join(ROOT, target))) missing.push(`${relative(file)} names ${target}`);
      }
    }

    expect(missing).toEqual([]);
  });

  it("links only to lesson anchors that exist", () => {
    const broken: string[] = [];

    for (const [file, raw] of sources) {
      const source = withoutTemplateLiterals(raw);
      for (const match of source.matchAll(/href=["{]"?(\/[a-z0-9/\-]*)#([a-z0-9\-]+)"/g)) {
        const route = match[1];
        const anchor = `${route}#${match[2]}`;
        // Only check links into lesson pages; other anchors are not lessons.
        if (registryHrefs.has(route) && !registryAnchors.has(anchor)) broken.push(`${relative(file)} links to ${anchor}`);
      }
    }

    expect(broken).toEqual([]);
  });

  it("renders every registry lesson exactly once", () => {
    const counts = new Map<string, number>();
    for (const file of lessonFiles) {
      for (const match of (sources.get(file) ?? "").matchAll(/lessonProps\(\s*\w+\s*,\s*"([^"]+)"\s*\)/g)) {
        counts.set(match[1], (counts.get(match[1]) ?? 0) + 1);
      }
    }

    const problems = modules.flatMap((module) =>
      module.pages.flatMap((page) =>
        page.lessons
          .filter((lesson) => counts.get(lesson.id) !== 1)
          .map((lesson) => `${page.href}#${lesson.id} rendered ${counts.get(lesson.id) ?? 0} times`),
      ),
    );

    expect(problems).toEqual([]);
  });

  it("uses no hard-coded DOM ids in lesson code", () => {
    const literalIds: string[] = [];

    for (const file of lessonFiles) {
      const source = withoutTemplateLiterals(sources.get(file) ?? "");
      for (const match of source.matchAll(/\s(id|htmlFor|aria-labelledby|aria-describedby|aria-controls)="([^"]+)"/g)) {
        literalIds.push(`${relative(file)}: ${match[1]}="${match[2]}"`);
      }
    }

    expect(literalIds).toEqual([]);
  });
});
