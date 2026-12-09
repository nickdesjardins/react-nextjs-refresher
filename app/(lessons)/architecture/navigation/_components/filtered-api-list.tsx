import { Boundary } from "@/components/lesson/boundary";
import { Code } from "@/components/lesson/code";
import { FilterControls } from "../_demos/filter-controls";
import { NAVIGATION_APIS, SORT_OPTIONS, filterApis, sortApis } from "../_lib/navigation-apis";
import { type SearchParamsRecord, buildHref, filterUpdates, readFilter } from "../_lib/search-params";

/**
 * The server half of /architecture/navigation#search-params-state.
 *
 * An async Server Component that awaits the page's searchParams, so it
 * renders at request time and must sit inside <Suspense> (the lesson
 * provides it). It filters and sorts on the server and hands the current
 * values to <FilterControls> as props: the URL is the only state.
 *
 * The `group` class lets the list dim with CSS while <FilterControls> has
 * data-pending set, without any client code here.
 */
export async function FilteredApiList({ searchParams }: { searchParams: Promise<SearchParamsRecord> }) {
  const { q, sort } = readFilter(await searchParams);
  const apis = sortApis(filterApis(NAVIGATION_APIS, q), sort);
  const query = buildHref("", "", filterUpdates(q, sort));
  const sortLabel = SORT_OPTIONS.find((option) => option.value === sort)?.label.toLowerCase();

  return (
    <div className="group grid gap-4">
      <Boundary kind="client" label="<FilterControls> (client)">
        <FilterControls q={q} sort={sort} />
      </Boundary>

      <Boundary kind="server" label="<FilteredApiList> (server)">
        <div className="grid gap-2 transition-opacity group-has-data-pending:opacity-60">
          <p className="text-sm text-ink-2">
            The server read {query === "" ? "an empty query string" : <Code>{query}</Code>} and kept {apis.length} of{" "}
            {NAVIGATION_APIS.length} APIs, sorted by {sortLabel}.
          </p>
          <div className="overflow-x-auto rounded-lg border border-rule bg-paper">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Navigation APIs matching the filter</caption>
              <thead>
                <tr className="border-b border-rule text-ink-3">
                  <th scope="col" className="px-3 py-2 font-semibold">
                    API
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    Import from
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    What it does
                  </th>
                </tr>
              </thead>
              <tbody>
                {apis.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3 py-3 text-ink-3">
                      No API matches “{q}”.
                    </td>
                  </tr>
                ) : (
                  apis.map((api) => (
                    <tr key={api.name} className="border-b border-rule last:border-b-0">
                      <th scope="row" className="whitespace-nowrap px-3 py-2 font-mono text-[0.8rem] font-semibold text-ink">
                        {api.name}
                      </th>
                      <td className="whitespace-nowrap px-3 py-2 font-mono text-[0.8rem] text-ink-2">{api.importPath}</td>
                      <td className="min-w-48 px-3 py-2 text-ink-2">{api.summary}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Boundary>
    </div>
  );
}

/** Suspense fallback while the search params are read (first load only). */
export function FilteredApiListFallback() {
  return (
    <div className="grid min-h-64 place-items-center rounded-lg border border-dashed border-rule bg-paper p-6 text-sm text-ink-3">
      Reading the search params on the server…
    </div>
  );
}
