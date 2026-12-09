/**
 * Shape of the module registry. The registry is the single source of truth
 * for navigation (sidebar, home page syllabus) and for lesson numbering.
 */

export type LessonEntry = {
  /** Anchor id used on the page (<Lesson id>). Kebab-case, unique per page. */
  id: string;
  title: string;
};

export type ModulePage = {
  /** Route path, e.g. "/hooks" or "/architecture/navigation". */
  href: string;
  title: string;
  /** One or two sentences shown under the page title. */
  summary: string;
  /** APIs this page covers (rendered as code chips). Defaults to the module's. */
  apis?: string[];
  lessons: LessonEntry[];
};

export type ModuleEntry = {
  slug: string;
  /** Position in the recommended reading order (1-based). */
  number: number;
  title: string;
  /** Shorter title for the sidebar. */
  navTitle: string;
  summary: string;
  apis: string[];
  pages: ModulePage[];
};
