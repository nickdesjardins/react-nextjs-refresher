import type { ModuleEntry } from "./types";

/** Module 3. Lesson ids must match the <Lesson id> values on /server-components. */
export const serverComponentsModule: ModuleEntry = {
  slug: "server-components",
  number: 3,
  title: "Server Components, Suspense & use()",
  navTitle: "Server Components",
  summary:
    "Fetch data where it lives, stream it in with Suspense, and hand promises to Client Components that unwrap them with use().",
  apis: ["async components", "<Suspense>", "use()", '"use cache"', "server-only"],
  pages: [
    {
      href: "/server-components",
      title: "Server Components, Suspense & use()",
      summary:
        "Components that run on the server can be async and read data directly. Suspense decides what streams in later, and use() lets the client pick up where the server left off.",
      lessons: [
        { id: "async-components", title: "Async Server Components fetch their own data" },
        { id: "nested-suspense", title: "Streaming with nested Suspense boundaries" },
        { id: "use-promise", title: "Passing promises to the client with use()" },
        { id: "use-context", title: "Reading context with use()" },
        { id: "composition", title: "Server Components inside Client Components" },
        { id: "cached-components", title: "Cached and request-time content side by side" },
        { id: "errors", title: "When a streamed promise fails" },
      ],
    },
  ],
};
