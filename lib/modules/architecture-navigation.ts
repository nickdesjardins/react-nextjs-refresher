import type { ModulePage } from "./types";

/**
 * Registry entries for the second half of Module 1 (Next.js architecture):
 * the navigation page and the routing lab.
 * Lesson ids must match the <Lesson id> values used on each page.
 */
export const navigationPages: ModulePage[] = [
  {
    href: "/architecture/navigation",
    title: "Navigation",
    summary:
      "Client-side navigation in the App Router: links and prefetching, the router hooks, URL state, and why layouts and recently visited pages keep their state.",
    apis: ["<Link>", "useRouter", "usePathname", "useSearchParams", "useSelectedLayoutSegment", "useLinkStatus"],
    lessons: [
      { id: "link-and-prefetching", title: "<Link> and prefetching" },
      { id: "router-hooks", title: "Reading the URL with usePathname and friends" },
      { id: "search-params-state", title: "Search params as shareable state" },
      { id: "imperative-navigation", title: "Navigating from code with useRouter" },
      { id: "persistent-layouts", title: "Layouts persist, and hidden pages keep their state" },
    ],
  },
  {
    href: "/architecture/routing",
    title: "Routing lab",
    summary:
      "Working examples of dynamic segments, loading and error states, not-found handling, and a modal built from parallel and intercepted routes.",
    apis: ["[slug]", "generateStaticParams", "loading.tsx", "error.tsx", "notFound()", "@slot", "(.)segment"],
    lessons: [
      { id: "dynamic-segments", title: "Dynamic segments and generateStaticParams" },
      { id: "loading-and-errors", title: "Loading, error and not-found states" },
      { id: "parallel-intercepting", title: "A modal from parallel and intercepted routes" },
    ],
  },
];
