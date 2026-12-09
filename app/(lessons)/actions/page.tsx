import type { Metadata } from "next";
import { LessonPager } from "@/components/lesson/lesson-pager";
import { PageIntro } from "@/components/lesson/page-intro";
import { actionsModule, getPage } from "@/lib/modules";
import { ActionsOutsideFormsLesson } from "./_lessons/actions-outside-forms";
import { RevalidationLesson } from "./_lessons/revalidation";
import { ServerActionsLesson } from "./_lessons/server-actions";
import { UseActionStateLesson } from "./_lessons/use-action-state";
import { UseFormStatusLesson } from "./_lessons/use-form-status";
import { UseOptimisticLesson } from "./_lessons/use-optimistic";

const page = getPage(actionsModule, "/actions");

export const metadata: Metadata = { title: page.title, description: page.summary };

/**
 * /actions (Module 4). This file is the page's table of contents:
 * - _lessons/ holds one Server Component per lesson (prose, demo, comparison)
 * - _demos/ holds the "use client" demos; _components/ the Server Components they sit in
 * - _lib/ holds the fake database (store.ts), every Server Action (actions.ts),
 *   and the plain types and validators both sides share
 *
 * Every data read on this page is either cached ("use cache" + cacheTag) or
 * request-time inside <Suspense>, so the page still prerenders a static shell.
 */
export default function ActionsPage() {
  return (
    <>
      <PageIntro
        module={actionsModule}
        page={page}
        readFirst={[
          {
            path: "app/(lessons)/actions/_lib/actions.ts",
            why: "Every Server Action on the page: input checks, writes, and the call that refreshes the screen.",
          },
          {
            path: "app/(lessons)/actions/_demos/rsvp-form.tsx",
            why: "useActionState with field errors, echoed values and a pending state.",
          },
          {
            path: "app/(lessons)/actions/_demos/optimistic-thread.tsx",
            why: "useOptimistic with a reducer inside a form action, and rollback without a catch block.",
          },
          {
            path: "app/(lessons)/actions/_lib/store.ts",
            why: "The same data read through a cache and at request time, and which call refreshes each.",
          },
        ]}
      />
      <ServerActionsLesson />
      <UseActionStateLesson />
      <UseFormStatusLesson />
      <UseOptimisticLesson />
      <ActionsOutsideFormsLesson />
      <RevalidationLesson />
      <LessonPager href={page.href} />
    </>
  );
}
