import type { Metadata } from "next";
import { LessonPager } from "@/components/lesson/lesson-pager";
import { PageIntro } from "@/components/lesson/page-intro";
import { concurrentModule, getPage } from "@/lib/modules";
import { ActivityLesson } from "./_lessons/activity";
import { AsyncTransitionsLesson } from "./_lessons/async-transitions";
import { ContextLesson } from "./_lessons/context";
import { ContextPerformanceLesson } from "./_lessons/context-performance";
import { UseDeferredValueLesson } from "./_lessons/use-deferred-value";
import { UseTransitionLesson } from "./_lessons/use-transition";

const page = getPage(concurrentModule, "/concurrent");

export const metadata: Metadata = { title: page.title, description: page.summary };

/**
 * /concurrent (Module 5). This file is the page's table of contents:
 * - _lessons/ holds one Server Component per lesson (prose, demo, comparison)
 * - _demos/ holds the live demos, "use client" components and their tests
 * - _components/ holds the Server Components the context demo renders
 * - _lib/ holds plain modules: slow work, fake data, the fake settings service
 */
export default function ConcurrentPage() {
  return (
    <>
      <PageIntro
        module={concurrentModule}
        page={page}
        readFirst={[
          {
            path: "app/(lessons)/concurrent/_demos/weather-dashboard.tsx",
            why: "A context provider in a Client Component, wrapped around Server Components passed in as a prop.",
          },
          {
            path: "app/(lessons)/concurrent/_demos/cart-context.tsx",
            why: "One context against two, with and without memoized values: the fixes for extra re-renders.",
          },
          {
            path: "app/(lessons)/concurrent/_demos/transition-tabs.tsx",
            why: "An urgent update and a transition from the same click, with isPending dimming the stale panel.",
          },
          {
            path: "app/(lessons)/concurrent/_demos/async-settings.tsx",
            why: "An async transition with Suspense and an error boundary, including the wrap after await.",
          },
        ]}
      />
      <ContextLesson />
      <ContextPerformanceLesson />
      <UseTransitionLesson />
      <UseDeferredValueLesson />
      <AsyncTransitionsLesson />
      <ActivityLesson />
      <LessonPager href={page.href} />
    </>
  );
}
