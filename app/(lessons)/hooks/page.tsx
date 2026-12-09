import type { Metadata } from "next";
import { LessonPager } from "@/components/lesson/lesson-pager";
import { PageIntro } from "@/components/lesson/page-intro";
import { getPage, hooksModule } from "@/lib/modules";
import { CustomHooksLesson } from "./_lessons/custom-hooks";
import { MemoizationLesson } from "./_lessons/memoization";
import { RefsLesson } from "./_lessons/refs";
import { StaleClosuresLesson } from "./_lessons/stale-closures";
import { StateSnapshotsLesson } from "./_lessons/state-snapshots";
import { UseReducerLesson } from "./_lessons/use-reducer";

const page = getPage(hooksModule, "/hooks");

export const metadata: Metadata = { title: page.title, description: page.summary };

/**
 * /hooks (Module 2). This file is the page's table of contents:
 * - _lessons/ holds one Server Component per lesson (prose, demo, comparison)
 * - _demos/ holds the live demos, small "use client" components
 * - _lib/ holds plain modules: reducers, data, and the custom hooks
 * Folders starting with "_" are private: the router ignores them.
 *
 * The page is a Server Component with no request-time data, so it is
 * prerendered in full. The demos hydrate in the browser.
 */
export default function HooksPage() {
  return (
    <>
      <PageIntro
        module={hooksModule}
        page={page}
        readFirst={[
          {
            path: "app/(lessons)/hooks/_lib/cart.ts",
            why: "A typed reducer: every cart change in one pure function, with an exhaustiveness check.",
          },
          {
            path: "app/(lessons)/hooks/_demos/memo-lab.tsx",
            why: "Why memo only helps once useCallback and useMemo keep every prop the same.",
          },
          {
            path: "app/(lessons)/hooks/_lib/use-stopwatch.ts",
            why: "A custom hook: a reducer plus an interval effect that cleans up after itself.",
          },
          {
            path: "app/(lessons)/hooks/_demos/stale-tickers.tsx",
            why: "One interval written three ways: a stale closure, an updater, and useEffectEvent.",
          },
        ]}
      />
      <StateSnapshotsLesson />
      <UseReducerLesson />
      <RefsLesson />
      <MemoizationLesson />
      <CustomHooksLesson />
      <StaleClosuresLesson />
      <LessonPager href={page.href} />
    </>
  );
}
