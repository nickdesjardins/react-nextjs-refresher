import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { ShellDemo } from "../_components/shell-stamps";
import { RefreshButton } from "../_demos/refresh-button";

const page = getPage(architectureModule, "/architecture/rendering");

// Then: getServerSideProps makes the whole page dynamic. Nothing is sent
// until the data is ready, and the static parts render again every time.
const THEN_WHOLE_PAGE_DYNAMIC = `
  // pages/dashboard.tsx (Pages Router)
  export async function getServerSideProps() {
    // Runs on every request. The page waits for it.
    const stats = await getStats();
    return { props: { stats, servedAt: new Date().toISOString() } };
  }

  export default function Dashboard({ stats, servedAt }) {
    return (
      <main>
        <h1>Dashboard</h1> {/* static, rendered per request anyway */}
        <Stats stats={stats} />
        <p>Served at {servedAt}</p>
      </main>
    );
  }
`;

// Now: trimmed from ../_components/shell-stamps.tsx.
const NOW_SHELL_WITH_HOLE = `
  async function ShellStamp() {
    "use cache";
    cacheLife("max");
    // Captured once, when the cache entry is filled.
    return <time>{new Date().toISOString()}</time>;
  }

  async function RequestStamp() {
    await io(); // everything below runs per request
    return <time>{new Date().toISOString()}</time>;
  }

  // In the page: the fallback ships in the static shell.
  <ShellStamp />
  <Suspense fallback={<span>Waiting for this request…</span>}>
    <RequestStamp />
  </Suspense>
`;

const SYMBOLS = [
  { symbol: "○", name: "Static", meaning: "The whole route is prerendered as HTML." },
  {
    symbol: "◐",
    name: "Partial Prerender",
    meaning: "A static HTML shell is prerendered; the rest renders on demand and streams in.",
  },
  {
    symbol: "ƒ",
    name: "Dynamic",
    meaning: "The route renders on demand. For a Cache Components page, the build accepted an empty prerender.",
  },
];

/**
 * Lesson: with Cache Components every route is prerendered into a static
 * shell (static JSX, cached output, Suspense fallbacks); request-time parts
 * are holes that stream in.
 *
 * Server Component: the demo is ../_components/shell-stamps.tsx plus one
 * client <RefreshButton>.
 */
export function StaticShellLesson() {
  return (
    <Lesson {...lessonProps(page, "static-shell")}>
      <Prose>
        <p>
          With Cache Components, Next.js prerenders every route when you build. Whatever can finish ahead of time
          becomes the <strong>static shell</strong>: static JSX, the output of anything marked{" "}
          <Code>&quot;use cache&quot;</Code>, and a Suspense fallback in place of each part that has to wait for the
          request. The shell is HTML for direct visits plus an RSC payload for client navigations, and it can be
          served from a CDN without running your components. Next.js calls this Partial Prerendering, and with Cache
          Components it’s the only rendering model for App Router pages.
        </p>
        <p>
          Work that needs the request leaves a <strong>hole</strong> in the shell: uncached data,{" "}
          <Code>cookies()</Code>, <Code>headers()</Code>, <Code>searchParams</Code>, and anything after{" "}
          <Code>await io()</Code> or <Code>await connection()</Code>. The hole shows its Suspense fallback until the
          server renders it for that request and streams the result into place, as{" "}
          <a href="#streaming">the next lesson</a> shows. Request-time work with no Suspense boundary above it is
          reported in development and fails <Code>next build</Code>. Suspense alone doesn’t make anything dynamic,
          though: synchronous work finishes during the prerender either way.
        </p>
        <p>
          Time and randomness need a decision, because <Code>Date.now()</Code>, <Code>new Date()</Code> and{" "}
          <Code>Math.random()</Code> would freeze into the shell. Next.js rejects them during a prerender. Call{" "}
          <Code>await io()</Code> first, inside a Suspense boundary, for a fresh value on every request, or read them
          inside <Code>&quot;use cache&quot;</Code> to capture one value and share it until the cache entry is renewed.
        </p>
        <p>
          <Code>next build</Code> marks each route in its output with how much HTML it could prerender:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-96 border-collapse text-left text-[0.95rem]">
            <caption className="pb-2 text-left text-sm text-ink-3">
              Route symbols in the build output, with Cache Components
            </caption>
            <thead>
              <tr className="border-b border-rule-strong">
                <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                  Symbol
                </th>
                <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                  Name
                </th>
                <th scope="col" className="py-1.5 font-semibold text-ink">
                  Meaning
                </th>
              </tr>
            </thead>
            <tbody className="align-top">
              {SYMBOLS.map((row) => (
                <tr key={row.name} className="border-b border-rule">
                  <th scope="row" className="py-1.5 pr-4 font-mono text-lg font-normal text-ink">
                    {row.symbol}
                  </th>
                  <td className="py-1.5 pr-4 whitespace-nowrap">{row.name}</td>
                  <td className="py-1.5">{row.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Prose>

      <Demo
        title="A cached stamp and a request-time stamp"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/rendering/_components/shell-stamps.tsx",
          "app/(lessons)/architecture/rendering/_demos/refresh-button.tsx",
        ]}
        instructions="Click “Reload the data”, or reload the browser tab, and compare the two times."
      >
        <div className="grid gap-5">
          <ShellDemo />
          <RefreshButton pendingText="Rendering the route again on the server…">Reload the data</RefreshButton>
        </div>
      </Demo>

      <KeyPoints>
        <li>Each reload changes the request-time stamp: the server renders that hole again for every request.</li>
        <li>
          The cached stamp stays put across reloads: while the shell and its entry are fresh, the component doesn’t run
          again.
        </li>
        <li>
          Expiring the tag in <a href="#caching">the caching lesson</a> re-renders this page in the action’s response,
          and in that response the cached stamp is unchanged: it has no tag, so <Code>updateTag</Code> leaves its entry
          alone.
        </li>
        <li>
          In development, a hard reload (Ctrl+Shift+R, or Cmd+Shift+R on a Mac) or DevTools’ “Disable cache” option
          bypasses server caches, so both stamps change.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A dynamic page then, a static shell with holes now"
        then={{ label: "getServerSideProps renders the whole page per request", code: THEN_WHOLE_PAGE_DYNAMIC }}
        now={{
          label: "A cached component and a request-time hole in the same page",
          code: NOW_SHELL_WITH_HOLE,
          note: "Trimmed from the demo above.",
        }}
      >
        <p>
          <Code>getServerSideProps</Code> made a page dynamic as a whole: the heading, the navigation and every static
          word rendered again for each request, after the data arrived. In the App Router before Cache Components, one{" "}
          <Code>cookies()</Code> call or <Code>export const dynamic = &quot;force-dynamic&quot;</Code> did the same to an
          entire route.
        </p>
        <p>
          Now being dynamic is a property of a component, not of a route. The static parts ship from the shell at
          once, and only the holes wait for the request. With Cache Components enabled, a segment that still exports{" "}
          <Code>dynamic</Code>, <Code>revalidate</Code> or <Code>fetchCache</Code> errors. Delete{" "}
          <Code>force-dynamic</Code>: uncached work already runs per request.
        </p>
      </ThenVsNow>

      <Callout tone="note" title="Development is not production">
        <p>
          The dev server has no build step. It renders each request on demand, fills a <Code>&quot;use cache&quot;</Code>{" "}
          entry the first time something needs it and reuses it after that. A code edit that hot-reloads the page starts
          new entries, so a stamp can change while you work.
        </p>
        <p>
          To see the real shell, run <Code>npm run build</Code>, then <Code>npm start</Code>. The build output lists each
          route with its symbol. A route takes the shortest lifetime of the caches inside it: this page holds the
          caching lesson’s <Code>cacheLife(&quot;hours&quot;)</Code> snapshot, so the build reports a revalidate time of
          1 hour for it, and its shell is regenerated after that hour or when the snapshot’s tag is expired. The cached
          stamp shows when the build ran until the first regeneration, which runs it again: entries filled during the
          build aren’t kept in the running server’s memory. On a serverless host such as Vercel, each instance has its
          own short-lived memory, so later regenerations can run it again too.
        </p>
      </Callout>

      <Callout tone="gotcha">
        <p>
          A synchronous read such as <Code>readFileSync</Code> is predictable, so it runs during the prerender and its
          result joins the shell, like the source listing in <a href="#server-by-default">the first lesson</a>. An{" "}
          <Code>await readFile()</Code> during render counts as uncached data: it needs{" "}
          <Code>&quot;use cache&quot;</Code> or a Suspense boundary above it.
        </p>
        <p>
          The shell keeps that HTML, but on a page with request-time parts the server still runs the component again
          for every request to build the RSC payload, so the file has to ship with the server code. Next.js traces a
          fixed path like the source listing’s. A path built at runtime needs{" "}
          <Code>outputFileTracingIncludes</Code> in <Code>next.config.ts</Code>.
        </p>
      </Callout>
    </Lesson>
  );
}
