import type { ModuleEntry } from "./types";

/** Module 5. Lesson ids must match the <Lesson id> values on /concurrent. */
export const concurrentModule: ModuleEntry = {
  slug: "concurrent",
  number: 5,
  title: "Context, transitions & concurrent rendering",
  navTitle: "Context & concurrency",
  summary:
    "Share state without prop drilling, keep typing responsive during heavy renders with useTransition and useDeferredValue, and keep hidden UI alive with Activity.",
  apis: ["createContext", "<Context>", "useContext", "use", "useTransition", "useDeferredValue", "<Activity>"],
  pages: [
    {
      href: "/concurrent",
      title: "Context, transitions & concurrent rendering",
      summary:
        "Context removes prop drilling. Transitions and deferred values tell React which updates can wait, so typing never freezes behind an expensive render.",
      lessons: [
        { id: "context", title: "Context instead of prop drilling" },
        { id: "context-performance", title: "Keeping context updates cheap" },
        { id: "use-transition", title: "useTransition for heavy updates" },
        { id: "use-deferred-value", title: "useDeferredValue for derived views" },
        { id: "async-transitions", title: "Async transitions and pending state" },
        { id: "activity", title: "Activity: hide UI without losing state" },
      ],
    },
  ],
};
