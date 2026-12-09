/**
 * Turns lesson hrefs such as "/actions#revalidation" into links labeled with
 * the lesson's title from the module registry, so link text always names its
 * target. Throws for an href that matches no lesson, which fails the render
 * (and the unit test) instead of shipping a dead link.
 *
 * Kept apart from pages-router-map.ts so the client table doesn't pull the
 * registry into the browser: the lesson resolves links on the server.
 */
import { modules, type ModuleEntry } from "@/lib/modules";
import type { LessonLink, Mapping, ResolvedMapping } from "./pages-router-map";

export function lessonLink(href: string, registry: readonly ModuleEntry[] = modules): LessonLink {
  const [path, id] = href.split("#");
  const page = registry.flatMap((module) => module.pages).find((candidate) => candidate.href === path);
  const lesson = page?.lessons.find((candidate) => candidate.id === id);
  if (!lesson) throw new Error(`No lesson at ${href}`);
  return { href, label: lesson.title };
}

export function withLessonLinks(rows: readonly Mapping[]): ResolvedMapping[] {
  return rows.map((row) => ({ ...row, links: row.links.map((href) => lessonLink(href)) }));
}
