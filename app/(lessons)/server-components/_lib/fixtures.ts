/**
 * Deterministic rows behind the fake data layer (see data.ts).
 *
 * A plain module: Server Components, the data layer and tests all import it.
 * Every request sees the same rows, so server output never depends on time
 * or randomness. The package, its releases and its people are made up.
 */

import type { DiscussionComment } from "./comments";

export type Release = {
  version: string;
  /** ISO day, e.g. "2026-11-18". Format it with formatDay() from ./format. */
  date: string;
  title: string;
  notes: string;
};

export const RELEASES: readonly Release[] = [
  {
    version: "3.2.0",
    date: "2026-11-18",
    title: "Async selectors",
    notes: "Selectors can return a promise, and components unwrap it with use().",
  },
  {
    version: "3.1.1",
    date: "2026-10-29",
    title: "Subscription fix",
    notes: "Unsubscribing during a notification no longer skips the next listener.",
  },
  {
    version: "3.1.0",
    date: "2026-09-14",
    title: "Devtools panel",
    notes: "Inspect every store and replay its last 50 updates.",
  },
  {
    version: "3.0.0",
    date: "2026-07-02",
    title: "React 19 only",
    notes: "ref is a regular prop now, so the forwardRef wrappers are gone.",
  },
];

export type Repository = {
  name: string;
  description: string;
  stars: number;
  license: string;
};

export const REPOSITORY: Repository = {
  name: "tidepool",
  description: "A small state library for React 19.",
  stars: 4812,
  license: "MIT",
};

export const CONTRIBUTORS: readonly string[] = ["Ana Lima", "Kenji Sato", "Priya Raman", "Tom Becker", "Lea Morel"];

export type Issue = { number: number; title: string };

export const OPEN_ISSUES: readonly Issue[] = [
  { number: 412, title: "Selector runs twice in Strict Mode" },
  { number: 409, title: "Docs: explain use() with stores" },
  { number: 397, title: "Types for async selectors" },
];

export type IssueComment = { issue: number; author: string; body: string };

export const NEWEST_COMMENT: IssueComment = {
  issue: 412,
  author: "Kenji Sato",
  body: "Strict Mode renders twice on purpose in development. The selector is pure, so this is expected.",
};

export const DISCUSSION: readonly DiscussionComment[] = [
  { id: "c1", author: "Ana Lima", kind: "question", postedOn: "2026-12-01", body: "Can a selector read from another store?" },
  { id: "c2", author: "Tom Becker", kind: "bug", postedOn: "2026-12-02", body: "The devtools panel forgets its filter after a reload." },
  {
    id: "c3",
    author: "Priya Raman",
    kind: "idea",
    postedOn: "2026-12-03",
    body: "Let useSelector take an equality function as a second argument.",
  },
  {
    id: "c4",
    author: "Kenji Sato",
    kind: "question",
    postedOn: "2026-12-04",
    body: "Does an async selector read with use() need a Suspense boundary?",
  },
  { id: "c5", author: "Lea Morel", kind: "bug", postedOn: "2026-12-05", body: "The types break when a store holds a Map." },
  { id: "c6", author: "Ana Lima", kind: "idea", postedOn: "2026-12-06", body: "Ship a codemod from the 2.x subscribe API." },
];

export type WeeklyDownloads = { week: string; downloads: number };

export const DOWNLOADS: readonly WeeklyDownloads[] = [
  { week: "Week 46", downloads: 41_380 },
  { week: "Week 47", downloads: 43_905 },
  { week: "Week 48", downloads: 45_112 },
  { week: "Week 49", downloads: 48_210 },
];

export type PopularPackage = { name: string; weeklyDownloads: number };

export const POPULAR_PACKAGES: readonly PopularPackage[] = [
  { name: "tidepool", weeklyDownloads: 48_210 },
  { name: "tidepool-devtools", weeklyDownloads: 12_904 },
  { name: "tidepool-persist", weeklyDownloads: 9_377 },
  { name: "tidepool-query", weeklyDownloads: 6_051 },
];

export type SignedInUser = { name: string; plan: string };

export const SIGNED_IN_USER: SignedInUser = { name: "Ana Lima", plan: "Team plan" };

export type WeeklyReport = {
  week: string;
  downloads: number;
  issuesClosed: number;
  pullRequestsMerged: number;
};

export const WEEKLY_REPORT: WeeklyReport = {
  week: "Week 49, 2026",
  downloads: 48_210,
  issuesClosed: 17,
  pullRequestsMerged: 9,
};
