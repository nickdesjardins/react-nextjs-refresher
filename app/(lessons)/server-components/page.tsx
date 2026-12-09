import type { Metadata } from "next";
import { LessonPager } from "@/components/lesson/lesson-pager";
import { PageIntro } from "@/components/lesson/page-intro";
import { getPage, serverComponentsModule } from "@/lib/modules";
import { AsyncComponentsLesson } from "./_lessons/async-components";
import { CachedComponentsLesson } from "./_lessons/cached-components";
import { CompositionLesson } from "./_lessons/composition";
import { ErrorsLesson } from "./_lessons/errors";
import { NestedSuspenseLesson } from "./_lessons/nested-suspense";
import { UseContextLesson } from "./_lessons/use-context";
import { UsePromiseLesson } from "./_lessons/use-promise";

const page = getPage(serverComponentsModule, "/server-components");

export const metadata: Metadata = { title: page.title, description: page.summary };

export default function ServerComponentsPage() {
  return (
    <>
      <PageIntro
        module={serverComponentsModule}
        page={page}
        readFirst={[
          {
            path: "app/(lessons)/server-components/_lib/data.ts",
            why: "The fake data layer. Every loader awaits io(), which makes it request-time work, and two loaders show what React cache() changes.",
          },
          {
            path: "app/(lessons)/server-components/_components/waterfall-vs-parallel.tsx",
            why: "Three awaits in one boundary next to one boundary per part, each printing when it was ready.",
          },
          {
            path: "app/(lessons)/server-components/_demos/comment-browser.tsx",
            why: "A Client Component that unwraps a promise started on the server with use().",
          },
          {
            path: "app/(lessons)/server-components/_components/cached-panels.tsx",
            why: "A “use cache” component with cacheLife and cacheTag, rendered next to a request-time panel.",
          },
        ]}
      />
      <AsyncComponentsLesson />
      <NestedSuspenseLesson />
      <UsePromiseLesson />
      <UseContextLesson />
      <CompositionLesson />
      <CachedComponentsLesson />
      <ErrorsLesson />
      <LessonPager href={page.href} />
    </>
  );
}
