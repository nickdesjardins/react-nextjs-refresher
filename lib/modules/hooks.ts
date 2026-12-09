import type { ModuleEntry } from "./types";

/** Module 2. Lesson ids must match the <Lesson id> values on /hooks. */
export const hooksModule: ModuleEntry = {
  slug: "hooks",
  number: 2,
  title: "Core hooks & state lab",
  navTitle: "Hooks & state",
  summary:
    "useState, useReducer, useRef, useMemo, useCallback and custom hooks in a live playground, with re-renders and stale closures made visible.",
  apis: [
    "useState",
    "useReducer",
    "useRef",
    "useImperativeHandle",
    "useMemo",
    "useCallback",
    "memo",
    "useEffectEvent",
    "custom hooks",
  ],
  pages: [
    {
      href: "/hooks",
      title: "Core hooks & state lab",
      summary:
        "A live playground for the hooks you use every day. Every demo shows when components re-render, so the rules stop being abstract.",
      lessons: [
        { id: "state-snapshots", title: "State is a snapshot" },
        { id: "use-reducer", title: "useReducer for related state" },
        { id: "refs", title: "useRef, and ref as a regular prop" },
        { id: "memoization", title: "useMemo, useCallback and memo" },
        { id: "custom-hooks", title: "Custom hooks" },
        { id: "stale-closures", title: "Stale closures, and how to avoid them" },
      ],
    },
  ],
};
