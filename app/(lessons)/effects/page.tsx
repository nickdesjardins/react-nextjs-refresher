import type { Metadata } from "next";
import { LessonPager } from "@/components/lesson/lesson-pager";
import { PageIntro } from "@/components/lesson/page-intro";
import { effectsModule, getPage } from "@/lib/modules";
import { DataFetchingLesson } from "./_lessons/data-fetching";
import { DerivedStateLesson } from "./_lessons/derived-state";
import { EventHandlersLesson } from "./_lessons/event-handlers";
import { ExternalStoresLesson } from "./_lessons/external-stores";
import { ResetWithKeyLesson } from "./_lessons/reset-with-key";
import { SynchronizingLesson } from "./_lessons/synchronizing";
import { UseEffectEventLesson } from "./_lessons/use-effect-event";

const page = getPage(effectsModule, "/effects");

export const metadata: Metadata = { title: page.title, description: page.summary };

/**
 * /effects (Module 6). This file is the page's table of contents:
 * - _lessons/ holds one Server Component per lesson (prose, demo, comparison)
 * - _demos/ holds the live demos, small "use client" components
 * - _lib/ holds plain modules: the fake chat server, browser stores, fake users
 * - _components/ holds the server-rendered pieces of the data-fetching lesson
 * Folders starting with "_" are private: the router ignores them.
 *
 * The page is prerendered except for one <Suspense> boundary in the
 * data-fetching lesson, which streams a Server Component at request time.
 */
export default function EffectsPage() {
  return (
    <>
      <PageIntro
        module={effectsModule}
        page={page}
        readFirst={[
          {
            path: "app/(lessons)/effects/_demos/chat-room.tsx",
            why: "One effect that connects, reconnects when the room changes, and cleans up.",
          },
          {
            path: "app/(lessons)/effects/_demos/chat-notifications.tsx",
            why: "The same effect with and without useEffectEvent, side by side.",
          },
          {
            path: "app/(lessons)/effects/_lib/window-size-store.ts",
            why: "A store whose snapshot is cached, so useSyncExternalStore re-renders only on real changes.",
          },
          {
            path: "app/(lessons)/effects/_demos/user-race.tsx",
            why: "Two effect fetches that differ by one ignore flag, and the race that flag prevents.",
          },
        ]}
      />
      <DerivedStateLesson />
      <EventHandlersLesson />
      <ResetWithKeyLesson />
      <ExternalStoresLesson />
      <SynchronizingLesson />
      <UseEffectEventLesson />
      <DataFetchingLesson />
      <LessonPager href={page.href} />
    </>
  );
}
