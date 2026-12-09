import type { Metadata } from "next";
import { LessonPager } from "@/components/lesson/lesson-pager";
import { PageIntro } from "@/components/lesson/page-intro";
import { architectureModule, getPage } from "@/lib/modules";
import { DynamicAndAdvancedLesson } from "./_lessons/dynamic-and-advanced";
import { FoldersAreRoutesLesson } from "./_lessons/folders-are-routes";
import { OrganizingLesson } from "./_lessons/organizing";
import { PagesRouterMapLesson } from "./_lessons/pages-router-map";
import { SpecialFilesLesson } from "./_lessons/special-files";

const page = getPage(architectureModule, "/architecture");

export const metadata: Metadata = { title: page.title, description: page.summary };

/**
 * /architecture (Module 1, page 1: project anatomy). This file is the page's
 * table of contents:
 * - _lessons/ holds one Server Component per lesson
 * - _demos/ holds the live demos, small "use client" components
 * - _lib/ holds plain, tested modules: the routing rules the demos apply
 * - _components/ holds Server Components that the lessons render
 * Folders starting with "_" are private: the router ignores them. The
 * rendering/, navigation/ and routing/ folders are this module's other pages.
 *
 * The page is a Server Component. Everything is prerendered into the static
 * shell except one panel in the last lesson, which renders for each request
 * inside <Suspense> and streams in.
 */
export default function ArchitecturePage() {
  return (
    <>
      <PageIntro
        module={architectureModule}
        page={page}
        readFirst={[
          {
            path: "app/(lessons)/architecture/_lib/resolve-route.ts",
            why: "The routing rules as one pure function: groups, private folders, slots and intercept markers.",
          },
          {
            path: "app/(lessons)/architecture/_lib/app-tree.ts",
            why: "This app’s own app/ folder as data, checked against the disk by its test.",
          },
          {
            path: "app/(lessons)/architecture/_lib/segment-files.ts",
            why: "How layout, template, error, loading and not-found nest, and who catches what.",
          },
          {
            path: "app/(lessons)/architecture/_components/render-time-panels.tsx",
            why: "getStaticProps and getServerSideProps rebuilt with use cache, io() and Suspense.",
          },
        ]}
      />
      <FoldersAreRoutesLesson />
      <SpecialFilesLesson />
      <OrganizingLesson />
      <DynamicAndAdvancedLesson />
      <PagesRouterMapLesson />
      <LessonPager href={page.href} />
    </>
  );
}
