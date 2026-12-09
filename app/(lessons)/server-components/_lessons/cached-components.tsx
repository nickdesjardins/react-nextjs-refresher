import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, lessonProps, serverComponentsModule } from "@/lib/modules";
import { CachedVsRequestDemo } from "../_components/cached-panels";
import { DedupeTable } from "../_components/dedupe-table";

const page = getPage(serverComponentsModule, "/server-components");

// Then: a cache configured per data source, with revalidate in seconds and hand-written keys.
const THEN_PER_SOURCE_CACHE = `
  // A fetch carried its own cache options...
  const res = await fetch("https://registry.example.com/popular", {
    cache: "force-cache",
    next: { revalidate: 3600, tags: ["popular"] },
  });
  const packages = await res.json();

  // ...and anything that wasn't a fetch needed a wrapper with key parts.
  const getPopularPackages = unstable_cache(
    async () => db.packages.findMany({ orderBy: { downloads: "desc" }, take: 4 }),
    ["popular-packages"], // plus any variables it uses that aren't arguments
    { revalidate: 3600, tags: ["popular"] },
  );
`;

// Now: trimmed from ../_components/cached-panels.tsx.
const NOW_USE_CACHE = `
  export async function PopularPackages() {
    "use cache";
    cacheLife("hours");
    cacheTag("server-components:popular");

    const packages = await getPopularPackages();
    const generatedAt = Date.now(); // read once, when the entry is filled

    return (
      <PanelFrame title="Popular packages" badge={<Badge tone="success">Cached for hours</Badge>}>
        {/* ...the list */}
        <p>
          Generated at <span>{formatUtcTime(generatedAt)}</span>
        </p>
      </PanelFrame>
    );
  }

  // Request time: rendered again for every request, inside <Suspense>
  export async function AccountPanel() {
    const user = await getSignedInUser(); // its query awaits io() first
    const renderedAt = Date.now(); // so this only runs at request time
    // ...
  }
`;

// Now: trimmed from ../_lib/data.ts.
const NOW_REACT_CACHE = `
  import { cache } from "react";

  // One query per request, however many components ask.
  export const getSignedInUser = cache(async (): Promise<SignedInUser> => {
    getQueryCounts().withCache += 1;
    return querySignedInUser();
  });

  // The same query without cache(): every call runs it again.
  export async function getSignedInUserUncached(): Promise<SignedInUser> {
    getQueryCounts().withoutCache += 1;
    return querySignedInUser();
  }
`;

/**
 * Lesson: "use cache" with cacheLife and cacheTag next to request-time
 * content, and React cache() for deduplicating a loader within one request.
 */
export function CachedComponentsLesson() {
  return (
    <Lesson {...lessonProps(page, "cached-components")}>
      <Prose>
        <p>
          Every loader on this page so far starts with <Code>await io()</Code>, so it runs again for every request,
          inside a Suspense boundary. Content that’s the same for every visitor can be cached instead. Put{" "}
          <Code>{'"use cache"'}</Code> at the top of an async function or component, and Next.js stores its output
          and reuses it for later requests. <Code>cacheLife</Code> sets how long the entry lasts, and{" "}
          <Code>cacheTag</Code> labels it so a Server Action can expire it when the data changes.
        </p>
        <p>
          Cached and request-time content sit side by side in one route. The cached part is filled while the route
          prerenders, so it ships in the static shell and needs no fallback. The request-time part streams into its
          own <Code>{"<Suspense>"}</Code> boundary. Inside <Code>{'"use cache"'}</Code>, reading the time or a random
          value is allowed: it runs once, when the entry is filled, and every request sees that value until the entry
          is regenerated.
        </p>
        <p>
          React’s <Code>cache()</Code> is a different tool with a much shorter memory. It wraps a function so that
          calls with the same arguments during one server request share a single result, and the next request starts
          empty. Use it when several components need the same data and you don’t want to pass it down: each one calls
          the loader, and only the first call runs the query.
        </p>
      </Prose>

      <Demo
        title="A cached panel next to a request-time panel"
        kind="server"
        file={[
          "app/(lessons)/server-components/_components/cached-panels.tsx",
          "app/(lessons)/server-components/_lib/data.ts",
        ]}
        instructions="Reload the page a few times and compare the two times. On the dev server, also do a hard reload (Ctrl+Shift+R, or Cmd+Shift+R on a Mac) and compare again."
      >
        <CachedVsRequestDemo />
      </Demo>

      <Demo
        title="Two components, one query, with cache()"
        kind="server"
        file={[
          "app/(lessons)/server-components/_components/dedupe-table.tsx",
          "app/(lessons)/server-components/_lib/data.ts",
        ]}
        instructions="Compare the two counts in the last column, then reload: they stay the same, because every request starts counting from zero."
      >
        <DedupeTable />
      </Demo>

      <KeyPoints>
        <li>
          On a normal reload, “Rendered at” changes and “Generated at” doesn’t: the account panel renders again for
          every request, and the popular list comes from the cache.
        </li>
        <li>
          The popular list arrives with the page, with no skeleton. Only the account panel shows a fallback first.
        </li>
        <li>
          In the table, the two components that use the <Code>cache()</Code> version share one query, and the two
          that use the plain version run two. The account panel in the first demo calls{" "}
          <Code>getSignedInUser()</Code> as well, and the count still says 1.
        </li>
        <li>
          In development, a hard reload changes “Generated at” too, and normal reloads after it keep the new time: a
          request sent with <Code>cache-control: no-cache</Code>, which is what a hard reload and the DevTools “Disable
          cache” option send, skips the server caches. A production build, which is what a deployed site runs, ignores
          that header, so a hard reload there doesn’t change “Generated at”.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A cache per data source then, use cache now"
        then={{
          label: "fetch with next.revalidate, or unstable_cache with key parts",
          code: THEN_PER_SOURCE_CACHE,
        }}
        now={{
          label: "“use cache” with cacheLife and cacheTag, next to request-time content",
          code: NOW_USE_CACHE,
          note: "Trimmed from the demo’s file.",
        }}
      >
        <p>
          The older caches were set per data source. Each <Code>fetch</Code> carried its own options, and any other
          data source went through <Code>unstable_cache</Code>, with key parts that had to list any variables the
          function used without taking them as arguments. The lifetime was a number of seconds. <Code>unstable_cache</Code> still works, but for
          most cases <Code>{'"use cache"'}</Code> replaces it in Next.js 16.
        </p>
        <p>
          <Code>{'"use cache"'}</Code> works on any async function or component, whatever it reads. The key comes
          from the function itself, its arguments and any outside variables it uses, so there’s no key array to
          maintain. <Code>cacheLife</Code> takes a named
          profile. With <Code>{'"hours"'}</Code>, the server reuses the entry for an hour. The first request after
          that still gets the cached output while a fresh one renders in the background, and after a day without
          requests, the next one waits for a fresh render. In the browser, the router reuses the output for five
          minutes without asking the server.
        </p>
        <p>
          How cached output fits into the route’s static shell is covered in{" "}
          <a href="/architecture/rendering#caching">Choosing what to cache with use cache</a>. Expiring a tag after a
          mutation is covered in <a href="/actions#revalidation">Showing fresh data after a mutation</a>.
        </p>
      </ThenVsNow>

      <CodeBlock code={NOW_REACT_CACHE} lang="ts" title="The two loaders behind the table, trimmed from _lib/data.ts" />

      <Callout tone="gotcha">
        <p>
          React’s <Code>cache()</Code> doesn’t reach into <Code>{'"use cache"'}</Code>. A cached function or
          component runs with its own, empty React cache, so it can’t read what the rest of the request stored, such
          as this request’s query counts. Pass what it needs as arguments instead: they become part of its cache key.
        </p>
      </Callout>

      <Callout tone="note" title="Caching in development">
        <p>
          The dev server keeps cache entries across normal reloads, but a hard reload skips them, and editing a file
          gives the cached code a new key. To see the real behavior, run a production build (
          <Code>npm run build</Code>, then <Code>npm start</Code>): “Generated at” then shows when the build or the
          last regeneration ran. It changes once the hour is up, or sooner if a Server Action expires the tag with{" "}
          <Code>updateTag</Code>.
        </p>
      </Callout>
    </Lesson>
  );
}
