import "server-only";
import { io } from "next/cache";
import { cache } from "react";
import { sleep } from "@/lib/sleep";
import type { DiscussionComment } from "./comments";
import {
  CONTRIBUTORS,
  DISCUSSION,
  DOWNLOADS,
  NEWEST_COMMENT,
  OPEN_ISSUES,
  POPULAR_PACKAGES,
  RELEASES,
  REPOSITORY,
  SIGNED_IN_USER,
  WEEKLY_REPORT,
  type Issue,
  type IssueComment,
  type PopularPackage,
  type Release,
  type Repository,
  type SignedInUser,
  type WeeklyDownloads,
  type WeeklyReport,
} from "./fixtures";
import { takeReportFailure } from "./report-store";

/**
 * Fake data layer for /server-components. Every loader behaves like a query:
 *
 * 1. `await io()`. While the build prerenders the page this never resolves,
 *    so a component that awaits a loader becomes a request-time hole and
 *    needs a <Suspense> boundary (or "use cache") above it. During a request,
 *    and inside "use cache", it resolves immediately.
 * 2. `await sleep(ms)`: fake latency, so streaming is visible.
 * 3. Return copies, so callers can't change the module's rows.
 *
 * `import "server-only"` makes any import from a Client Component a build
 * error, so none of this ever reaches the browser bundle.
 */

/** Fake latency per loader, in milliseconds. Lessons quote these numbers. */
export const LATENCY_MS = {
  releases: 1000,
  repository: 200,
  contributors: 400,
  issues: 700,
  newestComment: 300,
  discussion: 900,
  readme: 300,
  changelog: 500,
  downloads: 700,
  popular: 600,
  user: 300,
  report: 600,
} as const;

async function query<T>(latencyMs: number, read: () => T): Promise<T> {
  await io();
  await sleep(latencyMs);
  return read();
}

export function getReleases(): Promise<Release[]> {
  return query(LATENCY_MS.releases, () => RELEASES.map((release) => ({ ...release })));
}

export function getRepository(): Promise<Repository> {
  return query(LATENCY_MS.repository, () => ({ ...REPOSITORY }));
}

export function getContributors(): Promise<string[]> {
  return query(LATENCY_MS.contributors, () => [...CONTRIBUTORS]);
}

export function getOpenIssues(): Promise<Issue[]> {
  return query(LATENCY_MS.issues, () => OPEN_ISSUES.map((issue) => ({ ...issue })));
}

export function getNewestComment(): Promise<IssueComment> {
  return query(LATENCY_MS.newestComment, () => ({ ...NEWEST_COMMENT }));
}

export function getDiscussion(): Promise<DiscussionComment[]> {
  return query(LATENCY_MS.discussion, () => DISCUSSION.map((comment) => ({ ...comment })));
}

export type Readme = { summary: string; install: string; example: string };

export function getReadme(): Promise<Readme> {
  return query(LATENCY_MS.readme, () => ({
    summary: `${REPOSITORY.name} keeps shared state outside React and lets components subscribe to the slices they read.`,
    install: `npm install ${REPOSITORY.name}`,
    example: [
      'import { createStore, useSelector } from "tidepool";',
      "",
      "const cart = createStore({ items: [] });",
      "",
      "function CartCount() {",
      "  const count = useSelector(cart, (state) => state.items.length);",
      "  return <span>{count}</span>;",
      "}",
    ].join("\n"),
  }));
}

export function getChangelog(): Promise<Release[]> {
  return query(LATENCY_MS.changelog, () => RELEASES.map((release) => ({ ...release })));
}

export function getDownloads(): Promise<WeeklyDownloads[]> {
  return query(LATENCY_MS.downloads, () => DOWNLOADS.map((row) => ({ ...row })));
}

export function getPopularPackages(): Promise<PopularPackage[]> {
  return query(LATENCY_MS.popular, () => POPULAR_PACKAGES.map((pkg) => ({ ...pkg })));
}

/**
 * Query counter for the cache() demo, scoped to one request: cache() hands
 * every caller in the same request the same object, and the next request
 * gets a fresh one. A module-level counter would keep growing across requests.
 */
const getQueryCounts = cache(() => ({ withCache: 0, withoutCache: 0 }));

function querySignedInUser(): Promise<SignedInUser> {
  return query(LATENCY_MS.user, () => ({ ...SIGNED_IN_USER }));
}

/** The signed-in user, deduplicated with React cache(): one query per request, however many components ask. */
export const getSignedInUser = cache(async (): Promise<SignedInUser> => {
  getQueryCounts().withCache += 1;
  return querySignedInUser();
});

/** The same query without cache(): every call runs it again. */
export async function getSignedInUserUncached(): Promise<SignedInUser> {
  getQueryCounts().withoutCache += 1;
  return querySignedInUser();
}

/** How many times each user query ran during the current request. */
export function getUserQueryCounts(): { withCache: number; withoutCache: number } {
  return { ...getQueryCounts() };
}

/**
 * The errors demo's report. It rejects when the "fail the next load" switch
 * is armed (see report-store.ts). The switch is read after `await io()`, so
 * the build's prerender and link prefetches never consume it, and the page
 * never fails while it is being built.
 */
export async function getWeeklyReport(): Promise<WeeklyReport> {
  await io();
  const shouldFail = takeReportFailure();
  await sleep(LATENCY_MS.report);
  if (shouldFail) {
    throw new Error("The report service timed out.");
  }
  return { ...WEEKLY_REPORT };
}
