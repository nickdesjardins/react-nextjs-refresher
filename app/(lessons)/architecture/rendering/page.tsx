import type { Metadata } from "next";
import { LessonPager } from "@/components/lesson/lesson-pager";
import { PageIntro } from "@/components/lesson/page-intro";
import { architectureModule, getPage } from "@/lib/modules";
import { CachingLesson } from "./_lessons/caching";
import { ServerByDefaultLesson } from "./_lessons/server-by-default";
import { StaticShellLesson } from "./_lessons/static-shell";
import { StreamingLesson } from "./_lessons/streaming";
import { TheBoundaryLesson } from "./_lessons/the-boundary";

const page = getPage(architectureModule, "/architecture/rendering");

export const metadata: Metadata = { title: page.title, description: page.summary };

/**
 * /architecture/rendering (Module 1, page 2). This file is the page's table
 * of contents and a Server Component, like every page by default:
 * - _lessons/ holds one Server Component per lesson
 * - _components/ holds the Server Components the demos render
 * - _demos/ holds the small "use client" leaves
 * - _lib/ holds server data, Server Actions and shared types
 *
 * All five lessons share this one route. A refresh or a Server Action that
 * re-renders the route re-runs every request-time part of the page, so the
 * only per-request artificial delays live in the streaming demo, behind
 * per-request keys. (The cached snapshot also sleeps, but only while its
 * cache entry is being filled.)
 */
export default function RenderingPage() {
  return (
    <>
      <PageIntro
        module={architectureModule}
        page={page}
        readFirst={[
          {
            path: "app/(lessons)/architecture/rendering/_components/source-panel.tsx",
            why: "A Server Component that reads a file and highlights it, and sends no JavaScript for either.",
          },
          {
            path: "app/(lessons)/architecture/rendering/_demos/boundary-report.tsx",
            why: "A Client Component that receives a Date, a Map, a promise, JSX and a Server Action as props.",
          },
          {
            path: "app/(lessons)/architecture/rendering/_components/stream-run.tsx",
            why: "Three Suspense boundaries that stream in at their own pace, and the key that resets them.",
          },
          {
            path: "app/(lessons)/architecture/rendering/_lib/server-data.ts",
            why: "One request-time function and one tagged \"use cache\" function, side by side.",
          },
        ]}
      />
      <ServerByDefaultLesson />
      <TheBoundaryLesson />
      <StaticShellLesson />
      <StreamingLesson />
      <CachingLesson />
      <LessonPager href={page.href} />
    </>
  );
}
