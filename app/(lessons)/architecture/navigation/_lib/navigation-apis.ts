/**
 * Sample data for /architecture/navigation#search-params-state: the
 * navigation APIs this page teaches, plus the pure filter and sort the
 * Server Component applies to them. Plain module, so tests can import it.
 */

export type NavigationApi = {
  name: string;
  importPath: "next/link" | "next/navigation" | "next/form";
  summary: string;
};

export const NAVIGATION_APIS: readonly NavigationApi[] = [
  {
    name: "<Link>",
    importPath: "next/link",
    summary: "Renders an a element that navigates on the client and prefetches the route.",
  },
  { name: "useLinkStatus", importPath: "next/link", summary: "The pending state of the Link it is rendered inside." },
  {
    name: "<Form>",
    importPath: "next/form",
    summary: "Turns a GET form submission into a client navigation, with the fields as search params.",
  },
  {
    name: "useRouter",
    importPath: "next/navigation",
    summary: "push, replace, back, forward, refresh and prefetch, called from your own code.",
  },
  { name: "usePathname", importPath: "next/navigation", summary: "The current path, without the query string." },
  { name: "useSearchParams", importPath: "next/navigation", summary: "The search params of the current URL, read-only." },
  { name: "useParams", importPath: "next/navigation", summary: "The values of the route’s dynamic segments." },
  {
    name: "useSelectedLayoutSegment",
    importPath: "next/navigation",
    summary: "The active segment one level below the layout that calls it.",
  },
  {
    name: "useSelectedLayoutSegments",
    importPath: "next/navigation",
    summary: "Every active segment below the layout that calls it.",
  },
  {
    name: "redirect",
    importPath: "next/navigation",
    summary: "Sends the user to another URL from a Server Component or a Server Action.",
  },
  { name: "permanentRedirect", importPath: "next/navigation", summary: "Like redirect, with a permanent (308) status." },
  { name: "notFound", importPath: "next/navigation", summary: "Stops rendering and shows the closest not-found UI." },
];

export const SORT_OPTIONS = [
  { value: "name", label: "Name" },
  { value: "import", label: "Import path" },
] as const;

export type SortOrder = (typeof SORT_OPTIONS)[number]["value"];

export const DEFAULT_SORT: SortOrder = "name";

export function isSortOrder(value: unknown): value is SortOrder {
  return SORT_OPTIONS.some((option) => option.value === value);
}

/** Sort key for a name: "<Link>" sorts as "link". */
function nameKey(api: NavigationApi): string {
  return api.name.replace(/[<>]/g, "").toLowerCase();
}

/** Case-insensitive match on the name or the summary. An empty query keeps everything. */
export function filterApis(apis: readonly NavigationApi[], query: string): NavigationApi[] {
  const needle = query.trim().toLowerCase();
  if (needle === "") return [...apis];
  return apis.filter(
    (api) => api.name.toLowerCase().includes(needle) || api.summary.toLowerCase().includes(needle),
  );
}

/** Returns a new array; never sorts in place. */
export function sortApis(apis: readonly NavigationApi[], sort: SortOrder): NavigationApi[] {
  return [...apis].sort((a, b) => {
    if (sort === "import") {
      const byImport = a.importPath.localeCompare(b.importPath);
      if (byImport !== 0) return byImport;
    }
    return nameKey(a).localeCompare(nameKey(b));
  });
}
