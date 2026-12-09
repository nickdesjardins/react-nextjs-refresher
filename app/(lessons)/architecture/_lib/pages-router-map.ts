/**
 * Pages Router concepts and what replaced them in the App Router, for the
 * table in /architecture#pages-router-map.
 *
 * Sources:
 * - files and routing: node_modules/next/dist/docs/app/guides/migrating/app-router-migration.md
 * - data: the Cache Components docs (getting-started/caching.md, the use cache
 *   directive). The migration guide's fetch() cache options predate Cache
 *   Components, so they aren't used here. getStaticProps and getServerSideProps
 *   have no one-to-one replacement: their rows name the closest pattern.
 *
 * Most rows link to the lessons that show the replacement. The others name a
 * file to read instead, or nothing when no lesson demonstrates the row.
 * lesson-links.ts turns those hrefs into lesson titles from the module
 * registry, and pages-router-map.test.ts fails on any href that doesn't exist.
 */

export type MappingCategory = "routing" | "data" | "navigation";

export const CATEGORY_LABEL: Record<MappingCategory, string> = {
  routing: "Files and routing",
  data: "Data and caching",
  navigation: "Navigation",
};

export type Mapping = {
  /** Text with code spans between backticks. */
  then: string;
  now: string;
  category: MappingCategory;
  /** Lesson hrefs, e.g. "/architecture#special-files". */
  links: readonly string[];
  /** A file to read when no lesson demonstrates the row. */
  file?: string;
};

export const PAGES_ROUTER_MAP: readonly Mapping[] = [
  {
    category: "routing",
    then: "`pages/index.tsx` and `pages/about.tsx`",
    now: "`app/page.tsx` and `app/about/page.tsx`: the folder is the route",
    links: ["/architecture#folders-are-routes"],
  },
  {
    category: "routing",
    then: "`pages/blog/[slug].tsx`",
    now: "`app/blog/[slug]/page.tsx`",
    links: ["/architecture#dynamic-and-advanced", "/architecture/routing#dynamic-segments"],
  },
  {
    category: "routing",
    then: "`pages/_app.tsx` and `pages/_document.tsx`",
    now: "`app/layout.tsx`, the root layout, which renders `<html>` and `<body>`",
    links: ["/architecture#special-files"],
  },
  {
    category: "routing",
    then: "A `getLayout` function on each page",
    now: "A `layout.tsx` in the folder, which stays mounted across navigation",
    links: ["/architecture/navigation#persistent-layouts"],
  },
  {
    category: "routing",
    then: "`pages/_error.tsx` and `pages/404.tsx`",
    now: "`error.tsx` and `not-found.tsx`, in any segment",
    links: ["/architecture#special-files", "/architecture/routing#loading-and-errors"],
  },
  {
    category: "routing",
    then: "API routes in `pages/api/`",
    now: "`route.ts` route handlers, and Server Actions for mutations",
    links: ["/architecture#special-files", "/actions#server-actions"],
  },
  {
    category: "routing",
    then: "`next/head`",
    now: "The `metadata` export, or `generateMetadata()`",
    links: [],
    file: "app/(lessons)/architecture/page.tsx",
  },
  {
    category: "routing",
    then: "`middleware.ts`",
    now: "`proxy.ts`, renamed in Next.js 16",
    links: [],
  },
  {
    category: "data",
    then: "`getStaticProps`",
    now: "Closest equivalent: an async Server Component that reads data through a `\"use cache\"` function",
    links: ["/architecture/rendering#caching", "/server-components#cached-components"],
  },
  {
    category: "data",
    then: "`getServerSideProps`",
    now: "Closest equivalent: an async Server Component that reads request-time data inside `<Suspense>`",
    links: ["/architecture/rendering#static-shell", "/server-components#async-components"],
  },
  {
    category: "data",
    then: "`getInitialProps`",
    now: "An async Server Component that awaits its own data",
    links: ["/server-components#async-components"],
  },
  {
    category: "data",
    then: "`getStaticPaths`",
    now: "`generateStaticParams`, which must return at least one set of params",
    links: ["/architecture/routing#dynamic-segments"],
  },
  {
    category: "data",
    then: "`fallback: false` in `getStaticPaths`",
    now: "`notFound()` for params you don’t recognize, since unlisted params render on request",
    links: ["/architecture/routing#dynamic-segments"],
  },
  {
    category: "data",
    then: "ISR: `revalidate: 60` returned from `getStaticProps`",
    now: "`cacheLife()` inside the `\"use cache\"` function",
    links: ["/architecture/rendering#caching"],
  },
  {
    category: "data",
    then: "On-demand ISR with `res.revalidate(path)`",
    now: "`revalidatePath(path)`, or by tag: `updateTag()` in a Server Action or `revalidateTag(tag, profile)`",
    links: ["/actions#revalidation"],
  },
  {
    category: "data",
    then: "`export const dynamic` and `export const revalidate` (App Router without Cache Components)",
    now: "Removed under Cache Components: exporting them is an error",
    links: ["/architecture/rendering#static-shell"],
  },
  {
    category: "navigation",
    then: "`next/router`",
    now: "`next/navigation`: `useRouter`, `usePathname`, `useSearchParams` and `useParams`",
    links: ["/architecture/navigation#router-hooks"],
  },
  {
    category: "navigation",
    then: "`useRouter().query`",
    now: "`params` for path segments, and `searchParams` or `useSearchParams()` for the query string",
    links: ["/architecture#dynamic-and-advanced", "/architecture/navigation#search-params-state"],
  },
  {
    category: "navigation",
    then: "`router.events`",
    now: "`usePathname()` and `useSearchParams()`, read in an effect",
    links: ["/architecture/navigation#router-hooks"],
  },
  {
    category: "navigation",
    then: "`await router.push(url)`",
    now: "`router.push()` returns nothing: call it inside `startTransition` to show a pending state",
    links: ["/architecture/navigation#imperative-navigation"],
  },
  {
    category: "navigation",
    then: "Shallow routing: `router.push(url, undefined, { shallow: true })`",
    now: "Search params, `window.history.pushState()`, and intercepting routes for modal URLs",
    links: ["/architecture/navigation#search-params-state", "/architecture/routing#parallel-intercepting"],
  },
  {
    category: "navigation",
    then: "`<Link>` wrapping an `<a>`",
    now: "`<Link>` renders the `<a>` itself",
    links: ["/architecture/navigation#link-and-prefetching"],
  },
];

export type LessonLink = { href: string; label: string };

/** A row whose lesson hrefs were resolved to titles (see lesson-links.ts). */
export type ResolvedMapping = Omit<Mapping, "links"> & { links: LessonLink[] };

export type InlineSpan = { text: string; code: boolean };

/** Splits "Use `metadata` here" into text and code spans. */
export function splitInlineCode(text: string): InlineSpan[] {
  return text
    .split("`")
    .map((piece, index) => ({ text: piece, code: index % 2 === 1 }))
    .filter((span) => span.text !== "");
}

export function plainText(text: string): string {
  return text.replace(/`/g, "");
}

/** Rows whose then or now text contains `query` (case-insensitive), in one category or all. */
export function filterMappings<T extends Pick<Mapping, "then" | "now" | "category">>(
  rows: readonly T[],
  query: string,
  category: MappingCategory | "all",
): T[] {
  const needle = query.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (category === "all" || row.category === category) &&
      (needle === "" || `${plainText(row.then)} ${plainText(row.now)}`.toLowerCase().includes(needle)),
  );
}
