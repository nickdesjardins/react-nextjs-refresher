import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { SnapshotDemo } from "../_components/snapshot-panel";
import { ExpireSnapshotButton } from "../_demos/expire-snapshot-button";
import { RefreshButton } from "../_demos/refresh-button";

const page = getPage(architectureModule, "/architecture/rendering");

// Then: caching set per route or per fetch call, plus unstable_cache with a
// key array for anything that wasn't fetch (App Router before Cache Components).
const THEN_ROUTE_REVALIDATE = `
  // app/stats/page.tsx, before Cache Components
  export const revalidate = 60; // the whole route, at most once a minute

  export default async function Page() {
    const res = await fetch("https://api.example.com/stats", {
      next: { revalidate: 60, tags: ["stats"] },
    });
    return <Stats data={await res.json()} />;
  }

  // lib/data.ts: anything that wasn't fetch needed a key array.
  export const getVisitors = unstable_cache(
    async () => db.visitors.count(),
    ["visitors"],
    { revalidate: 60, tags: ["stats"] }
  );
`;

// Now: trimmed from ../_lib/server-data.ts and ../_lib/actions.ts.
const NOW_USE_CACHE = `
  // _lib/server-data.ts
  export async function getSnapshot() {
    "use cache";
    cacheLife("hours");
    cacheTag("rendering:snapshot");
    await sleep(800); // a slow query, paid only when the entry is filled
    return { generatedAt: new Date().toISOString() };
  }

  // _lib/actions.ts ("use server" at the top of the file)
  export async function expireSnapshot() {
    updateTag("rendering:snapshot"); // expire now, re-render this route
  }
`;

const PROFILES = [
  { name: "default", stale: "5 minutes", revalidate: "15 minutes", expire: "never" },
  { name: "seconds", stale: "30 seconds", revalidate: "1 second", expire: "1 minute" },
  { name: "minutes", stale: "5 minutes", revalidate: "1 minute", expire: "1 hour" },
  { name: "hours", stale: "5 minutes", revalidate: "1 hour", expire: "1 day" },
  { name: "days", stale: "5 minutes", revalidate: "1 day", expire: "1 week" },
  { name: "weeks", stale: "5 minutes", revalidate: "1 week", expire: "30 days" },
  { name: "max", stale: "5 minutes", revalidate: "30 days", expire: "1 year" },
];

/**
 * Lesson: everything is dynamic until you opt in with "use cache"; cacheLife
 * sets the lifetime and cacheTag plus updateTag (or revalidateTag with a
 * profile) invalidates on demand.
 *
 * Server Component: the cached read lives in ../_lib/server-data.ts, the
 * invalidation in ../_lib/actions.ts, and two client buttons drive the demo.
 */
export function CachingLesson() {
  return (
    <Lesson {...lessonProps(page, "caching")}>
      <Prose>
        <p>
          With Cache Components, everything is dynamic by default: a <Code>fetch</Code>, a database query or an awaited
          file read runs on every request unless you cache it. You opt in with <Code>&quot;use cache&quot;</Code> at one
          of three levels: at the top of a file, which caches every export; at the top of an async component, which
          caches its output; or at the top of an async function, which caches its return value. Next.js builds each
          entry’s key from the function, its arguments and the variables it captures. Arguments and return values must
          be serializable.
        </p>
        <p>
          <Code>cacheLife</Code> gives an entry its lifetime in three numbers. <strong>stale</strong> is how long the
          browser may reuse the result without asking the server. <strong>revalidate</strong> is when the server starts
          regenerating it in the background, while it keeps serving the cached copy. <strong>expire</strong> is how long
          the entry may go without traffic before the next request has to wait for a fresh copy. Pair every{" "}
          <Code>&quot;use cache&quot;</Code> with a <Code>cacheLife</Code>: without one, the <Code>default</Code>{" "}
          profile applies.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-104 border-collapse text-left text-[0.95rem]">
            <caption className="pb-2 text-left text-sm text-ink-3">The preset profiles for cacheLife()</caption>
            <thead>
              <tr className="border-b border-rule-strong">
                <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                  Profile
                </th>
                <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                  stale
                </th>
                <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                  revalidate
                </th>
                <th scope="col" className="py-1.5 font-semibold text-ink">
                  expire
                </th>
              </tr>
            </thead>
            <tbody>
              {PROFILES.map((profile) => (
                <tr key={profile.name} className="border-b border-rule">
                  <th scope="row" className="py-1.5 pr-4 font-normal">
                    <code className="inline-code">{profile.name}</code>
                  </th>
                  <td className="py-1.5 pr-4">{profile.stale}</td>
                  <td className="py-1.5 pr-4">{profile.revalidate}</td>
                  <td className="py-1.5">{profile.expire}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          A very short lifetime changes where an entry can live. The <Code>seconds</Code> profile expires too soon to be
          stored in the static shell, so it becomes a hole that needs a Suspense boundary, like request-time data.
        </p>
        <p>
          For data you change yourself, label the entry with <Code>cacheTag</Code> and invalidate the tag after the
          write. In a Server Action, <Code>updateTag(tag)</Code> expires the entry at once and re-renders the current
          route in the action’s response, so users see their own change. Elsewhere, for example in a Route Handler that
          receives a webhook, call <Code>revalidateTag(tag, &quot;max&quot;)</Code>: the next visitor gets the stale
          value while a fresh one is generated in the background. The second argument is required; the one-argument
          form is deprecated.
        </p>
      </Prose>

      <Demo
        title="A tagged cache entry next to request-time data"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/rendering/_lib/server-data.ts",
          "app/(lessons)/architecture/rendering/_lib/actions.ts",
          "app/(lessons)/architecture/rendering/_components/snapshot-panel.tsx",
          "app/(lessons)/architecture/rendering/_demos/expire-snapshot-button.tsx",
        ]}
        instructions="Click “Reload the data” a few times, then “Expire the cache tag”. Compare the two times after each click."
      >
        <div className="grid gap-5">
          <SnapshotDemo />
          <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
            <RefreshButton pendingText="Rendering the route again on the server…">Reload the data</RefreshButton>
            <ExpireSnapshotButton />
          </div>
        </div>
      </Demo>

      <KeyPoints>
        <li>
          “Reload the data” changes only the request-time value. The snapshot comes from the cache, because{" "}
          <Code>router.refresh()</Code> doesn’t touch server caches.
        </li>
        <li>
          “Expire the cache tag” stays pending while the snapshot is filled again. After <Code>updateTag</Code>, the next
          read waits for fresh data instead of serving the old entry.
        </li>
        <li>
          Both values change after the action without any <Code>router.refresh()</Code> call: the action’s response
          carried the re-rendered route.
        </li>
        <li>
          In that response, the cached stamp in <a href="#static-shell">the static shell lesson</a> is unchanged:{" "}
          <Code>updateTag</Code> expires only entries that carry its tag, and the rest are reused.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Route-level revalidation then, cached functions now"
        then={{
          label: "export const revalidate, fetch options and unstable_cache",
          code: THEN_ROUTE_REVALIDATE,
        }}
        now={{
          label: "use cache with cacheLife and cacheTag, and updateTag after a write",
          code: NOW_USE_CACHE,
          lang: "ts",
          note: "Trimmed from the demo above.",
        }}
      >
        <p>
          In the Pages Router, incremental static regeneration meant returning <Code>revalidate: 60</Code> from{" "}
          <Code>getStaticProps</Code>. In the App Router before Cache Components, you set caching per route with{" "}
          <Code>export const revalidate</Code> or <Code>export const dynamic</Code>, or per call with the{" "}
          <Code>next</Code> option of <Code>fetch</Code>. Anything that wasn’t <Code>fetch</Code> went through{" "}
          <Code>unstable_cache</Code> with a hand-written key array.
        </p>
        <p>
          With Cache Components enabled, those segment exports are errors. Caching moves to the function that does the
          work: <Code>&quot;use cache&quot;</Code> derives the key, <Code>cacheLife</Code> replaces the revalidate
          numbers, <Code>cacheTag</Code> replaces <Code>next.tags</Code>, and <Code>updateTag</Code> gives a Server Action
          read-your-own-writes. <Code>unstable_cache</Code> still works, so it can wait. For more, see{" "}
          <a href="/server-components#cached-components">cached and request-time content side by side</a> and{" "}
          <a href="/actions#revalidation">showing fresh data after a mutation</a>.
        </p>
      </ThenVsNow>

      <Callout tone="note" title="Where cache entries live">
        <p>
          By default, <Code>&quot;use cache&quot;</Code> keeps entries in the memory of the server that filled them.
          Restarting the server loses them, so restarting the dev server resets this demo, and on serverless platforms
          they may not survive from one request to the next. Prerendered output is stored separately, on disk when you
          self-host. In development, a hard reload bypasses server caches and a code edit that hot-reloads the page
          starts new entries: run <Code>npm run build</Code> and <Code>npm start</Code> to see production behavior.
        </p>
      </Callout>

      <Callout tone="gotcha">
        <p>
          Server Actions are public endpoints. <Code>expireSnapshot</Code> can be called with a direct POST request, not
          only from this button. Here that regenerates a timestamp; a real action checks who is calling and validates
          its input before it writes or invalidates anything.
        </p>
      </Callout>
    </Lesson>
  );
}
