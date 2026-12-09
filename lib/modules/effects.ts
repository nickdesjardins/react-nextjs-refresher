import type { ModuleEntry } from "./types";

/** Module 6. Lesson ids must match the <Lesson id> values on /effects. */
export const effectsModule: ModuleEntry = {
  slug: "effects",
  number: 6,
  title: "Escape hatches & useEffect discipline",
  navTitle: "Effects discipline",
  summary:
    "When useEffect is the right tool (external systems, subscriptions, DOM integrations) and when derived values, event handlers, keys or server data are simpler and correct.",
  apis: ["useEffect", "useSyncExternalStore", "useEffectEvent", "key"],
  pages: [
    {
      href: "/effects",
      title: "Escape hatches & useEffect discipline",
      summary:
        "Effects synchronize React with systems outside React. Most other uses have a simpler, faster replacement, and this page shows each one running side by side.",
      lessons: [
        { id: "derived-state", title: "Derive values during render" },
        { id: "event-handlers", title: "Event handlers, not effects, for user actions" },
        { id: "reset-with-key", title: "Reset state with a key" },
        { id: "external-stores", title: "Subscribe with useSyncExternalStore" },
        { id: "synchronizing", title: "Synchronizing with external systems, with cleanup" },
        { id: "use-effect-event", title: "useEffectEvent for non-reactive logic" },
        { id: "data-fetching", title: "Fetching data without effects" },
      ],
    },
  ],
};
