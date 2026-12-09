import type { Metadata } from "next";
import { LessonPager } from "@/components/lesson/lesson-pager";
import { PageIntro } from "@/components/lesson/page-intro";
import { architectureModule, getPage } from "@/lib/modules";
import { ImperativeNavigationLesson } from "./_lessons/imperative-navigation";
import { LinkAndPrefetchingLesson } from "./_lessons/link-and-prefetching";
import { PersistentLayoutsLesson } from "./_lessons/persistent-layouts";
import { RouterHooksLesson } from "./_lessons/router-hooks";
import { SearchParamsStateLesson } from "./_lessons/search-params-state";
import type { SearchParamsRecord } from "./_lib/search-params";

const page = getPage(architectureModule, "/architecture/navigation");

export const metadata: Metadata = { title: page.title, description: page.summary };

/**
 * /architecture/navigation (Module 1, page 3). This file is the page's table
 * of contents.
 *
 * It never awaits searchParams. It passes the promise down to the one
 * component that needs it (FilteredApiList, inside <Suspense>), so the rest
 * of the page stays in the prerendered shell. The demos link into real
 * sub-routes under ./playground.
 */
export default function NavigationPage({ searchParams }: { searchParams: Promise<SearchParamsRecord> }) {
  return (
    <>
      <PageIntro
        module={architectureModule}
        page={page}
        readFirst={[
          {
            path: "app/(lessons)/architecture/navigation/_components/filtered-api-list.tsx",
            why: "Reads searchParams inside Suspense and filters on the server: the URL is the only state.",
          },
          {
            path: "app/(lessons)/architecture/navigation/_demos/filter-controls.tsx",
            why: "Writes the URL with router.replace inside a transition, with useOptimistic for instant feedback.",
          },
          {
            path: "app/(lessons)/architecture/navigation/playground/layout.tsx",
            why: "A layout that stays mounted while its pages change, with each URL-reading Client Component in its own Suspense.",
          },
          {
            path: "app/(lessons)/architecture/navigation/_demos/router-hooks-readout.tsx",
            why: "Every URL hook from next/navigation in one component.",
          },
        ]}
      />
      <LinkAndPrefetchingLesson />
      <RouterHooksLesson />
      <SearchParamsStateLesson searchParams={searchParams} />
      <ImperativeNavigationLesson />
      <PersistentLayoutsLesson />
      <LessonPager href={page.href} />
    </>
  );
}
