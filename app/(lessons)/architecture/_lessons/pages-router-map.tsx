import { Boundary } from "@/components/lesson/boundary";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { RenderTimePanels } from "../_components/render-time-panels";
import { PagesRouterTable } from "../_demos/pages-router-table";
import { RefreshServerButton } from "../_demos/refresh-server-button";
import { withLessonLinks } from "../_lib/lesson-links";
import { PAGES_ROUTER_MAP } from "../_lib/pages-router-map";

const page = getPage(architectureModule, "/architecture");

// Resolved on the server: the client table gets lesson titles, not the registry.
const ROWS = withLessonLinks(PAGES_ROUTER_MAP);

// Then: a Pages Router page with getServerSideProps, after its docs.
const THEN_SERVER_SIDE_PROPS = `
  // pages/dashboard.tsx: the whole page renders for every request
  import type { GetServerSideProps } from "next";

  type Props = { renderedAt: string };

  export const getServerSideProps: GetServerSideProps<Props> = async () => ({
    props: { renderedAt: new Date().toISOString() },
  });

  export default function Dashboard({ renderedAt }: Props) {
    return <p>Rendered at {renderedAt}</p>;
  }

  // To build the page once instead, the whole page switches to
  // getStaticProps.
`;

// Now: trimmed from ../_components/render-time-panels.tsx, rendered by the
// demo above (the fake latency and the styling are left out).
const NOW_RENDER_TIMES = `
  import { Suspense } from "react";
  import { cacheLife, io } from "next/cache";

  /** Like getStaticProps: runs once, then requests reuse the result until it revalidates. */
  async function readCachedTime(): Promise<string> {
    "use cache";
    cacheLife("max");
    return new Date().toISOString();
  }

  /** Like getServerSideProps: runs for every request. */
  async function readRequestTime(): Promise<string> {
    await io(); // everything below runs at request time, never during prerendering
    return new Date().toISOString();
  }

  async function RequestTime() {
    const renderedAt = await readRequestTime();
    return <p>Rendered at <time dateTime={renderedAt}>{formatTime(renderedAt)}</time></p>;
  }

  // CachedTime is the same component, reading readCachedTime().

  export function RenderTimePanels() {
    return (
      <>
        <CachedTime />
        <Suspense fallback={<p>Waiting for this request’s render…</p>}>
          <RequestTime />
        </Suspense>
      </>
    );
  }
`;

/**
 * Lesson: a map from Pages Router concepts to their App Router replacements,
 * then the biggest change up close: data functions per page became caching
 * decisions per component.
 */
export function PagesRouterMapLesson() {
  return (
    <Lesson {...lessonProps(page, "pages-router-map")}>
      <Prose>
        <p>
          If you know the Pages Router, most of what you know has a counterpart here. The URLs work the same way, and
          square brackets still mark dynamic segments. What changed is the unit of work: a page used to be one file
          with data functions next to it, and a route is now a tree of Server Components, layouts and boundaries.
        </p>
        <p>
          The table maps the Pages Router names you’re likely to look for to what replaced them. Most rows link to
          the lesson in this course that shows the replacement working. The others name a file in this app that uses
          it, or say that it isn’t demonstrated in this app.
        </p>
      </Prose>

      <Demo
        title="Pages Router to App Router"
        kind="client"
        file={["app/(lessons)/architecture/_demos/pages-router-table.tsx", "app/(lessons)/architecture/_lib/pages-router-map.ts"]}
        instructions="Filter by a Pages Router name, such as getStaticProps, _app or router, or narrow the table to one topic."
      >
        <PagesRouterTable rows={ROWS} />
      </Demo>

      <Prose>
        <p>
          The biggest change is data. <Code>getStaticProps</Code> and <Code>getServerSideProps</Code> worked at the
          page level: the whole page was built ahead of time, or the whole page was rendered for each request, and
          its data arrived as props. With Cache Components the decision moves into the components. A{" "}
          <Code>{'"use cache"'}</Code> function is computed once and its result reused, with{" "}
          <Code>cacheLife()</Code> setting for how long. Code that runs after <Code>await io()</Code> or{" "}
          <Code>await connection()</Code>, or reads cookies, headers or uncached data, runs for each request inside a{" "}
          <Code>{"<Suspense>"}</Code> boundary. One page can do both: the cached part goes into the prerendered static
          shell, and the request-time part streams in after it.
        </p>
      </Prose>

      <Demo
        title="Built once, or rendered for each request"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/_components/render-time-panels.tsx",
          "app/(lessons)/architecture/_demos/refresh-server-button.tsx",
        ]}
        instructions="Click “Refresh with router.refresh()” or reload the page, and compare the two times."
      >
        <div className="grid gap-5">
          <RenderTimePanels />
          <Boundary kind="client" label="<RefreshServerButton>">
            <RefreshServerButton />
          </Boundary>
        </div>
      </Demo>

      <KeyPoints>
        <li>
          The cached time stays the same across refreshes and reloads: the <Code>{'"use cache"'}</Code> result is
          reused, like a page built by <Code>getStaticProps</Code>.
        </li>
        <li>
          The request time changes every time, after a short wait: it renders for each request, like{" "}
          <Code>getServerSideProps</Code>, and streams in behind its Suspense fallback.
        </li>
        <li>
          <Code>router.refresh()</Code> re-renders the Server Components without a full page load, but doesn’t clear
          server caches, so it can’t change the cached time.
        </li>
        <li>
          The button is the only Client Component in the demo. The two panels are Server Components, so their code
          never reaches the browser.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="getServerSideProps then, a cache decision per component now"
        then={{ label: "getServerSideProps decides for the whole page", code: THEN_SERVER_SIDE_PROPS }}
        now={{
          label: "use cache and io() decide per component",
          code: NOW_RENDER_TIMES,
          note: "Trimmed from the demo above.",
        }}
      >
        <p>
          In the Pages Router, mixing a value that rarely changes with one that must be fresh meant rendering the
          whole page for every request, or fetching the fresh part from the browser after load. Here each async
          function says what it needs: <Code>readCachedTime()</Code> is cached, <Code>readRequestTime()</Code> waits
          for a request, and the Suspense boundary marks where the static shell ends.
        </p>
        <p>
          The rendering page explains both halves in{" "}
          <a href="/architecture/rendering#static-shell">the static shell and dynamic holes</a> and{" "}
          <a href="/architecture/rendering#caching">choosing what to cache with use cache</a>.
        </p>
      </ThenVsNow>

      <Callout tone="note" title="Development and production differ">
        <p>
          The dev server keeps <Code>{'"use cache"'}</Code> results between requests too, but editing the file
          clears them, and a hard reload (Ctrl+Shift+R, or reloading with DevTools’ “Disable cache” on) bypasses
          server caches, so both times change. To see production behavior, run <Code>npm run build</Code> and{" "}
          <Code>npm start</Code>: the cached time then shows when the build ran, and <Code>{'cacheLife("max")'}</Code>{" "}
          keeps it for 30 days. After that, the next request still gets it while a fresh one renders in the
          background.
        </p>
      </Callout>
    </Lesson>
  );
}
