import { Boundary } from "@/components/lesson/boundary";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { actionsModule, getPage, lessonProps } from "@/lib/modules";
import { CounterViews } from "../_components/counter-views";
import { RevalidationControls } from "../_demos/revalidation-controls";

const page = getPage(actionsModule, "/actions");

// Then: on-demand ISR in a Pages Router API route, then a second request for fresh props.
const THEN_ON_DEMAND_ISR = `
  // pages/api/counter.ts
  export default async function handler(req, res) {
    if (req.method !== "POST") return res.status(405).end();
    await db.counter.increment();
    await res.revalidate("/counter"); // regenerate the static page
    res.json({ ok: true });
  }

  // pages/counter.tsx
  async function addOne() {
    await fetch("/api/counter", { method: "POST" });
    router.replace(router.asPath); // a second request, for the new props
  }
`;

// Now: trimmed from ../_lib/store.ts and ../_lib/actions.ts (fake delays left out).
const NOW_IN_THE_ACTION = `
  // _lib/store.ts
  export async function getCachedCount(): Promise<number> {
    "use cache";
    cacheLife("max");
    cacheTag(COUNTER_TAG);
    return db().counter;
  }

  // _lib/actions.ts
  "use server";

  export async function incrementWithUpdateTag(): Promise<number> {
    const value = incrementCount();
    updateTag(COUNTER_TAG); // expire the cached read now; this response re-renders the page
    return value;
  }

  export async function incrementWithRefresh(): Promise<number> {
    const value = incrementCount();
    refresh(); // re-render the page; cached reads keep their old entries
    return value;
  }
`;

const ROWS = [
  {
    call: "updateTag(tag)",
    cached: "Expired at once. The re-render waits for fresh data.",
    live: "Read again",
    rerender: "Yes",
    where: "Server Actions only",
  },
  {
    call: "refresh()",
    cached: "Kept as it was",
    live: "Read again",
    rerender: "Yes",
    where: "Server Actions only",
  },
  {
    call: 'revalidateTag(tag, "max")',
    cached: "Marked stale. The next request still gets the old value and refreshes it in the background.",
    live: "Not now",
    rerender: "No",
    where: "Server Functions and Route Handlers",
  },
  {
    call: "revalidatePath(path)",
    cached: "Everything cached for that path is invalidated",
    live: "Read again",
    rerender: "Yes, if you are on that path",
    where: "Server Functions and Route Handlers",
  },
  {
    call: "None of these",
    cached: "Kept as it was",
    live: "Not now",
    rerender: "No, only the return value comes back",
    where: "",
  },
];

/**
 * Lesson: after a write, the action decides what the user sees: updateTag for
 * cached reads, refresh() for request-time reads, revalidateTag(tag, "max")
 * for stale-while-revalidate, revalidatePath for a whole URL.
 */
export function RevalidationLesson() {
  return (
    <Lesson {...lessonProps(page, "revalidation")}>
      <Prose>
        <p>
          An action changes data on the server, but the page on screen came from an earlier render. Next doesn’t
          re-render it for you: an action that asks for nothing sends back only its return value. You choose what to
          refresh by calling one of four functions from <Code>next/cache</Code> inside the action, and the choice
          depends on how the page reads the data.
        </p>
        <p>
          <Code>updateTag(tag)</Code> is the read-your-own-writes tool. It expires every cached entry with that tag
          at once, and Next re-renders the current page in the same response, so the user sees the change without a
          second request. It works only in Server Actions. The guestbook, the RSVP form, the thread and the idea board
          above all use it.
        </p>
        <p>
          <Code>refresh()</Code> re-renders the current page without touching cached data. Reads that happen at
          request time run again, and cached reads keep their entries. Use it when the data you changed isn’t cached.
          It also works only in Server Actions. In a Client Component, use <Code>router.refresh()</Code> instead.
        </p>
        <p>
          <Code>{'revalidateTag(tag, "max")'}</Code> marks tagged data as stale instead of expiring it, and nothing
          re-renders. The next request for that data still gets the old value and starts a refresh in the background,
          so a later request sees the new one. It suits content where a short delay is fine, and it also works in
          Route Handlers, for webhooks. The second argument is required: the one-argument form is deprecated.
        </p>
        <p>
          <Code>revalidatePath(path)</Code> invalidates everything cached for a URL and, called from an action,
          re-renders that page if you’re on it. For now, it also makes pages you visited earlier refresh when you go
          back to them, so prefer tags when you know which ones changed.
        </p>
      </Prose>

      <Demo
        title="One counter, two reads, five ways to refresh"
        kind="mixed"
        file={[
          "app/(lessons)/actions/_components/counter-views.tsx",
          "app/(lessons)/actions/_demos/revalidation-controls.tsx",
          "app/(lessons)/actions/_lib/actions.ts",
          "app/(lessons)/actions/_lib/store.ts",
        ]}
        instructions="Each button adds 1 to the same server counter, then calls a different function, or none, to show fresh data. After each click, compare the two reads with the value in the log. After “Add 1 with revalidateTag”, reload the page twice."
      >
        <div className="grid gap-4">
          <CounterViews />
          <Boundary kind="client" label="<RevalidationControls> (client)">
            <RevalidationControls />
          </Boundary>
        </div>
        <p className="mt-4 text-xs text-ink-3">
          The counter lives in server memory, so other visitors’ clicks can move it too. Restarting the dev server
          resets it to 0. On a serverless host like the live site, each instance keeps its own count, so it can reset
          or differ from one request to the next.
        </p>
      </Demo>

      <KeyPoints>
        <li>
          “Add 1 with refresh” moves only the request-time read. The cached read keeps its entry until something
          invalidates the tag.
        </li>
        <li>
          “Add 1 with updateTag” and “Add 1 with revalidatePath” update both reads in the action’s own response.
        </li>
        <li>
          “Add 1 with revalidateTag” changes nothing on screen, though the log shows the new value. On the next reload,
          the cached read still shows the old value while it refreshes in the background, and the reload after that
          shows the new one. A hard reload in development skips the cache instead.
        </li>
        <li>
          “Add 1 without revalidating” sends back the value and nothing else, so neither read changes until something
          re-renders the page.
        </li>
      </KeyPoints>

      <div className="my-6 overflow-x-auto">
        <table className="w-full min-w-160 border-collapse text-left text-sm">
          <caption className="mb-2 text-left font-bold text-ink">What each call in the action does here</caption>
          <thead>
            <tr className="border-b border-rule-strong text-ink">
              <th scope="col" className="py-2 pr-4 font-semibold">
                Call
              </th>
              <th scope="col" className="py-2 pr-4 font-semibold">
                Cached read
              </th>
              <th scope="col" className="py-2 pr-4 font-semibold">
                Request-time read
              </th>
              <th scope="col" className="py-2 pr-4 font-semibold">
                Re-render in the response
              </th>
              <th scope="col" className="py-2 font-semibold">
                Where it can run
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.call} className="border-b border-rule align-top text-ink-2">
                <th scope="row" className="py-2 pr-4 font-normal">
                  <code className="inline-code whitespace-nowrap">{row.call}</code>
                </th>
                <td className="py-2 pr-4">{row.cached}</td>
                <td className="py-2 pr-4">{row.live}</td>
                <td className="py-2 pr-4">{row.rerender}</td>
                <td className="py-2">{row.where}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ThenVsNow
        title="On-demand ISR then, revalidation inside the action now"
        then={{ label: "res.revalidate in an API route, then a refetch (Pages Router)", code: THEN_ON_DEMAND_ISR }}
        now={{ label: "updateTag or refresh inside the Server Action", code: NOW_IN_THE_ACTION, lang: "ts" }}
      >
        <p>
          On-demand ISR could rebuild a page after a write, but the browser that made the write still needed another
          request to see it. The App Router’s client-side tool, <Code>router.refresh()</Code> after a POST, has a
          similar gap: it re-renders the route but doesn’t invalidate server-side caches, so cached reads come back
          unchanged. The functions in <Code>next/cache</Code> run inside the action, so the server updates its cache
          and the fresh page comes back in the action’s own response.
        </p>
        <p>
          The time-based side moved too: instead of <Code>export const revalidate</Code> on a page, each cached
          function declares its own lifetime with <Code>cacheLife</Code>. The{" "}
          <a href="/server-components#cached-components">cached components lesson</a> covers that half.
        </p>
      </ThenVsNow>

      <Callout tone="note" title="The whole page re-renders, not only the counter">
        <p>
          <Code>updateTag</Code>, <Code>refresh</Code> and <Code>revalidatePath</Code> re-render the whole current
          route, and the re-render reads request-time data again. So any action on this page that calls one of them
          also updates the request-time counter, even signing the guestbook. In development, a hard reload or the
          browser’s “Disable cache” setting skips server caches entirely. To see caching behave as it will in
          production, run <Code>npm run build</Code> and then <Code>npm start</Code>.
        </p>
      </Callout>
    </Lesson>
  );
}
