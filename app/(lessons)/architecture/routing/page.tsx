import type { Metadata } from "next";
import { LessonPager } from "@/components/lesson/lesson-pager";
import { PageIntro } from "@/components/lesson/page-intro";
import { architectureModule, getPage } from "@/lib/modules";
import { DynamicSegmentsLesson } from "./_lessons/dynamic-segments";
import { LoadingAndErrorsLesson } from "./_lessons/loading-and-errors";
import { ParallelInterceptingLesson } from "./_lessons/parallel-intercepting";

const page = getPage(architectureModule, "/architecture/routing");

export const metadata: Metadata = { title: page.title, description: page.summary };

/**
 * /architecture/routing, the routing lab (Module 1, page 4). This file is the
 * page's table of contents. The lab's real subject is the routes next to it:
 * - posts/[slug]/ has a dynamic segment with its own loading, error and
 *   not-found files
 * - gallery/ has a @modal slot and an intercepting route that opens photos
 *   in a modal
 *
 * The private folders hold everything else: _lessons/ (one Server Component
 * per lesson), _components/ (server-rendered demo pieces), _demos/ (the
 * "use client" islands) and _lib/ (data, server-only access and a Server
 * Action). The router ignores folders that start with "_".
 *
 * The page is a Server Component with no request-time data, so it is
 * prerendered in full. Only its Client Components hydrate in the browser,
 * such as the demo islands.
 */
export default function RoutingLabPage() {
  return (
    <>
      <PageIntro
        module={architectureModule}
        page={page}
        readFirst={[
          {
            path: "app/(lessons)/architecture/routing/posts/[slug]/page.tsx",
            why: "A dynamic segment: generateStaticParams, an awaited params promise, and notFound() for unknown slugs.",
          },
          {
            path: "app/(lessons)/architecture/routing/posts/[slug]/error.tsx",
            why: "An error boundary as a file: a Client Component that narrows an unknown error and recovers with retry().",
          },
          {
            path: "app/(lessons)/architecture/routing/gallery/layout.tsx",
            why: "A layout with two slots, children and modal, rendered side by side on every navigation.",
          },
          {
            path: "app/(lessons)/architecture/routing/_demos/photo-modal.tsx",
            why: "A native <dialog> driven by the URL, closed in a layout effect cleanup so hidden routes stay usable.",
          },
        ]}
      />
      <DynamicSegmentsLesson />
      <LoadingAndErrorsLesson />
      <ParallelInterceptingLesson />
      <LessonPager href={page.href} />
    </>
  );
}
