import type { ModuleEntry, ModulePage } from "./types";

/**
 * Props for <Lesson> looked up from the registry, so lesson numbers and titles
 * on the page always match the sidebar and table of contents.
 * Throws at render time (and therefore at build time) for unknown ids.
 */
export function lessonProps(page: ModulePage, id: string): { id: string; number: number; title: string } {
  const index = page.lessons.findIndex((lesson) => lesson.id === id);
  if (index === -1) {
    throw new Error(`Unknown lesson id "${id}" for page ${page.href}`);
  }
  return { id, number: index + 1, title: page.lessons[index].title };
}

/** Finds a page of a module by its href. Throws for unknown hrefs. */
export function getPage(module: ModuleEntry, href: string): ModulePage {
  const page = module.pages.find((candidate) => candidate.href === href);
  if (!page) {
    throw new Error(`Module "${module.slug}" has no page with href ${href}`);
  }
  return page;
}
