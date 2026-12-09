import { Suspense } from "react";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { FilteredApiList, FilteredApiListFallback } from "../_components/filtered-api-list";
import type { SearchParamsRecord } from "../_lib/search-params";

const page = getPage(architectureModule, "/architecture/navigation");

// Then: URL state in the Pages Router, read from router.query and filtered in the browser.
const THEN_SHALLOW_ROUTING = `
  // pages/apis.tsx (Pages Router)
  export const getStaticProps = async () => ({ props: { apis: await loadApis() } });

  export default function Apis({ apis }: { apis: Api[] }) {
    const router = useRouter();
    // router.query is {} while the page is prerendered: the HTML is never filtered.
    const q = typeof router.query.q === "string" ? router.query.q : "";
    // Every API ships to the browser, which filters them on each render.
    const visible = apis.filter((api) => api.name.toLowerCase().includes(q.toLowerCase()));

    function onChange(event: ChangeEvent<HTMLInputElement>) {
      const query = { ...router.query, q: event.target.value };
      // shallow: change the URL without running data fetching again
      router.replace({ pathname: router.pathname, query }, undefined, { shallow: true });
    }

    return <><input value={q} onChange={onChange} /><ApiTable apis={visible} /></>;
  }
`;

// Now: trimmed from ../_components/filtered-api-list.tsx and ../_demos/filter-controls.tsx.
const NOW_SEARCH_PARAMS = `
  // filtered-api-list.tsx: a Server Component, rendered inside <Suspense>
  export async function FilteredApiList({ searchParams }: { searchParams: Promise<SearchParamsRecord> }) {
    const { q, sort } = readFilter(await searchParams);
    const apis = sortApis(filterApis(NAVIGATION_APIS, q), sort);
    return <><FilterControls q={q} sort={sort} />{/* …a table of apis… */}</>;
  }

  // filter-controls.tsx ("use client"): writes the URL, never filters
  const [optimisticQ, setOptimisticQ] = useOptimistic(q);
  const [isPending, setIsPending] = useOptimistic(false);

  function update(nextQ: string, nextSort: SortOrder) {
    const href = buildHref(window.location.pathname, window.location.search, filterUpdates(nextQ, nextSort));
    startTransition(() => {
      setOptimisticQ(nextQ);
      setIsPending(true);
      router.replace(href, { scroll: false });
    });
  }
`;

/**
 * Lesson: keep filter state in the URL. The client writes the search
 * params, a Server Component reads them inside <Suspense> and filters.
 */
export function SearchParamsStateLesson({ searchParams }: { searchParams: Promise<SearchParamsRecord> }) {
  return (
    <Lesson {...lessonProps(page, "search-params-state")}>
      <Prose>
        <p>
          A filter, a sort order or a page number is state that people expect to keep when they reload, bookmark or
          share the page. In <Code>useState</Code> it disappears on reload and can’t be shared. In the URL’s search
          params it survives all of that, and the address bar becomes a link to exactly what’s on screen.
        </p>
        <p>
          The App Router lets the server read that state. A page receives <Code>searchParams</Code> as a prop: a
          promise of a plain object. Awaiting it makes that part of the page request-time work, so under Cache
          Components it belongs in a component inside <Code>{"<Suspense>"}</Code>, not at the top of the page. This
          page passes the promise to <Code>FilteredApiList</Code>, which awaits it, filters and sorts on the server,
          and sends back only the matching rows. The prose and code around the demo stay in the prerendered shell.
        </p>
        <p>
          The client half only writes the URL. The input calls <Code>router.replace()</Code> inside{" "}
          <Code>startTransition</Code>, and <Code>useOptimistic</Code> shows the typed value and a pending flag at
          once. When a navigation changes only the search params, Next keeps the old content on screen until the
          new render arrives, so the old list stays visible, dimmed, instead of being replaced by a fallback. It
          uses <Code>replace</Code> rather than <Code>push</Code> so that typing doesn’t add a history entry per
          keystroke.
        </p>
        <p>
          For a classic search form that navigates on submit, <Code>{"<Form>"}</Code> from <Code>next/form</Code>{" "}
          does the same job without client code of your own: with a string <Code>action</Code>, submitting makes a
          client navigation to that URL with the form fields as search params.
        </p>
      </Prose>

      <Demo
        title="A list filtered on the server from ?q= and &sort="
        kind="mixed"
        file={[
          "app/(lessons)/architecture/navigation/_demos/filter-controls.tsx",
          "app/(lessons)/architecture/navigation/_components/filtered-api-list.tsx",
          "app/(lessons)/architecture/navigation/_lib/search-params.ts",
        ]}
        instructions="Type “link” and choose a sort order, then reload the page. Open the playground and press the browser’s Back button too: the filter comes back from the URL."
      >
        <Suspense fallback={<FilteredApiListFallback />}>
          <FilteredApiList searchParams={searchParams} />
        </Suspense>
      </Demo>

      <KeyPoints>
        <li>
          The address bar changes as you type, and the sentence above the table shows the query string the server
          read.
        </li>
        <li>
          While the server renders, the previous list stays on screen, dimmed, and the status line says the list is
          updating. No loading fallback replaces it.
        </li>
        <li>
          A reload, the copied URL in a new tab, or Back from another page all show the same filter: the URL is the
          only place it lives.
        </li>
        <li>Typing adds no history entries. Each keystroke replaces the current one.</li>
      </KeyPoints>

      <ThenVsNow
        title="Filtered in the browser then, filtered on the server now"
        then={{ label: "router.query and shallow routing (Pages Router)", code: THEN_SHALLOW_ROUTING }}
        now={{
          label: "searchParams on the server, router.replace on the client",
          code: NOW_SEARCH_PARAMS,
          note: "Trimmed from the demo above.",
        }}
      >
        <p>
          Shallow routing changed the URL without running <Code>getStaticProps</Code> or{" "}
          <Code>getServerSideProps</Code> again, so the filtering happened in the browser, over every row the page
          had shipped. On a statically generated page, <Code>router.query</Code> was empty until hydration finished,
          so the first paint was always unfiltered.
        </p>
        <p>
          Now the server reads the URL on each navigation, filters, and sends back only the matching rows as a
          Server Component render. The HTML of a first visit already contains the filtered rows, and the only client
          code is the input that writes the URL.
        </p>
      </ThenVsNow>

      <Callout tone="rule">
        <p>
          Read the <Code>searchParams</Code> prop on the server when the query decides what data to load, as this
          filter does. Use <Code>useSearchParams()</Code> when the query only changes how the client presents data
          it already has.
        </p>
      </Callout>

      <Callout tone="gotcha">
        <p>
          Awaiting <Code>searchParams</Code> at the top of a page, outside any <Code>{"<Suspense>"}</Code>, blocks
          prerendering under Cache Components: the dev overlay and <Code>next build</Code> report “Uncached data was
          accessed outside of {"<Suspense>"}”. Pass the promise down to a component inside a boundary instead.
        </p>
      </Callout>
    </Lesson>
  );
}
