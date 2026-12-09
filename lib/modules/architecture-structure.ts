import type { ModulePage } from "./types";

/**
 * Registry entries for the first half of Module 1 (Next.js architecture):
 * the project anatomy page and the rendering & data flow page.
 * Lesson ids must match the <Lesson id> values used on each page.
 */
export const structurePages: ModulePage[] = [
  {
    href: "/architecture",
    title: "Project anatomy",
    summary:
      "How the App Router turns folders and specially named files into routes, layouts and UI states, mapped onto this app's own source tree.",
    apis: ["layout.tsx", "page.tsx", "loading.tsx", "error.tsx", "not-found.tsx", "template.tsx", "default.tsx", "route.ts"],
    lessons: [
      { id: "folders-are-routes", title: "Folders are routes, files are UI" },
      { id: "special-files", title: "The special files and how they nest" },
      { id: "organizing", title: "Route groups, private folders and colocation" },
      { id: "dynamic-and-advanced", title: "Dynamic, parallel and intercepted segments" },
      { id: "pages-router-map", title: "Coming from the Pages Router" },
    ],
  },
  {
    href: "/architecture/rendering",
    title: "Rendering & data flow",
    summary:
      "Where code runs, what ships to the browser, and how the static shell, streamed content and client islands fit together.",
    apis: ['"use client"', "Server Components", "<Suspense>", '"use cache"', "io()", "connection()"],
    lessons: [
      { id: "server-by-default", title: "Server by default, client by choice" },
      { id: "the-boundary", title: "What can cross the server/client boundary" },
      { id: "static-shell", title: "The static shell and dynamic holes" },
      { id: "streaming", title: "Streaming with Suspense" },
      { id: "caching", title: "Choosing what to cache with use cache" },
    ],
  },
];
