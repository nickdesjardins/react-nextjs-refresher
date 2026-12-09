import { navigationPages } from "./architecture-navigation";
import { structurePages } from "./architecture-structure";
import type { ModuleEntry } from "./types";

/**
 * Module 1. Its pages are defined in two files so they can be maintained
 * independently: architecture-structure.ts and architecture-navigation.ts.
 */
export const architectureModule: ModuleEntry = {
  slug: "architecture",
  number: 1,
  title: "Next.js architecture & navigation",
  navTitle: "Architecture & navigation",
  summary:
    "How an App Router project is organized, where code runs, how data flows from server to client, and how navigation works between routes.",
  apis: ["App Router", "layout.tsx", "page.tsx", "<Link>", "useRouter", '"use client"', "<Suspense>"],
  pages: [...structurePages, ...navigationPages],
};
