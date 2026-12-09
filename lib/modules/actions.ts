import type { ModuleEntry } from "./types";

/** Module 4. Lesson ids must match the <Lesson id> values on /actions. */
export const actionsModule: ModuleEntry = {
  slug: "actions",
  number: 4,
  title: "Actions, forms & optimistic UI",
  navTitle: "Actions & forms",
  summary:
    "Mutate data with Server Actions, get pending and error state from useActionState and useFormStatus, and update the UI instantly with useOptimistic.",
  apis: ['"use server"', "<form action>", "useActionState", "useFormStatus", "useOptimistic", "useTransition", "updateTag"],
  pages: [
    {
      href: "/actions",
      title: "Actions, forms & optimistic UI",
      summary:
        "Forms call server functions directly. React tracks the pending state, the result and the optimistic UI for you, so the hand-written loading and error flags go away.",
      lessons: [
        { id: "server-actions", title: "Server Actions and form actions" },
        { id: "use-action-state", title: "Validation and results with useActionState" },
        { id: "use-form-status", title: "Pending UI with useFormStatus" },
        { id: "use-optimistic", title: "Instant feedback with useOptimistic" },
        { id: "actions-outside-forms", title: "Calling actions from event handlers" },
        { id: "revalidation", title: "Showing fresh data after a mutation" },
      ],
    },
  ],
};
