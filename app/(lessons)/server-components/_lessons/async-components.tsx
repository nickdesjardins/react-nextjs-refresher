import { Suspense } from "react";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, lessonProps, serverComponentsModule } from "@/lib/modules";
import { PanelSkeleton } from "../_components/panel-skeleton";
import { ReleaseList } from "../_components/release-list";
import { LATENCY_MS } from "../_lib/data";
import { formatCount } from "../_lib/format";

const page = getPage(serverComponentsModule, "/server-components");

// Then: React 18 client-side fetching, with the state a component needed to track one request.
const THEN_EFFECT_FETCH = `
  function ReleaseList() {
    const [releases, setReleases] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
      let ignore = false; // drop responses that arrive after unmount
      fetch("/api/releases")
        .then((res) => res.json())
        .then((data) => { if (!ignore) setReleases(data); })
        .catch((err) => { if (!ignore) setError(err); })
        .finally(() => { if (!ignore) setIsLoading(false); });
      return () => { ignore = true; };
    }, []);

    if (isLoading) return <Spinner />;
    if (error) return <p>Could not load the releases.</p>;
    return <ol>{releases.map((r) => <li key={r.version}>{r.title}</li>)}</ol>;
  }
`;

// Now: trimmed from ../_components/release-list.tsx and this lesson file.
const NOW_ASYNC_COMPONENT = `
  export async function ReleaseList() {
    const releases = await getReleases();

    return (
      <ol aria-label="Latest releases">
        {releases.map((release) => (
          <li key={release.version}>{release.title}</li>
        ))}
      </ol>
    );
  }

  // The parent decides what shows while it waits:
  <Suspense fallback={<PanelSkeleton label="Loading releases" />}>
    <ReleaseList />
  </Suspense>
`;

/**
 * Lesson: an async Server Component awaits its data and returns JSX, and a
 * Suspense boundary decides what shows while it waits.
 */
export function AsyncComponentsLesson() {
  return (
    <Lesson {...lessonProps(page, "async-components")}>
      <Prose>
        <p>
          A Server Component can be an <Code>async</Code> function. It awaits its data like any other async code,
          then returns JSX. There’s no state to hold the result, no effect to start the request and no flag to track
          loading, because the component doesn’t render until the data is there.
        </p>
        <p>
          It runs only on the server, during the render, so it can query a database or an internal API directly, and
          none of its code or dependencies reach the browser. Only Server Components can be async. React rejects an
          async component in a <Code>{'"use client"'}</Code> file.
        </p>
        <p>
          While it waits, something has to stand in for it. Wrap it in <Code>{"<Suspense>"}</Code>: the fallback goes
          out with the first part of the page, and the content streams in when the query returns. With Cache
          Components enabled, as here, request-time data has to sit under a Suspense boundary or come from a cache,
          otherwise <Code>next build</Code> fails.
        </p>
      </Prose>

      <Demo
        title="An async component that reads a query"
        kind="server"
        file={["app/(lessons)/server-components/_components/release-list.tsx", "app/(lessons)/server-components/_lib/data.ts"]}
        instructions={`Reload the page and watch this box: the skeleton shows first, then the releases replace it about ${formatCount(LATENCY_MS.releases)} ms later.`}
      >
        <Suspense fallback={<PanelSkeleton label="Loading releases" lines={6} />}>
          <ReleaseList />
        </Suspense>
      </Demo>

      <KeyPoints>
        <li>
          The heading, this text and the skeleton arrive first. The list streams in when the query returns, about{" "}
          {formatCount(LATENCY_MS.releases)} ms later.
        </li>
        <li>
          <Code>ReleaseList</Code> has no <Code>useState</Code>, <Code>useEffect</Code> or loading flag: it awaits
          the query and returns the list.
        </li>
        <li>
          The browser never runs <Code>ReleaseList</Code>. It receives the rendered list; the component and the data
          layer it imports stay on the server.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Effect fetching then, async Server Components now"
        then={{ label: "useEffect with loading, error and data state", code: THEN_EFFECT_FETCH }}
        now={{
          label: "An async Server Component inside <Suspense>",
          code: NOW_ASYNC_COMPONENT,
          note: "Trimmed from the demo’s files.",
        }}
      >
        <p>
          The effect version runs only in the browser, after the JavaScript has loaded and the component has
          mounted, so the request starts late, and every component that fetches repeats the same three pieces of
          state and the ignore flag. The async version runs during the server render, next to the data. The loading
          state moves into the Suspense fallback, and a failed query goes to the nearest error boundary, as{" "}
          <a href="#errors">the errors lesson</a> shows.
        </p>
        <p>
          Client-side fetching still has its place, for data that changes while the page is open or that depends on
          what the user does. <a href="/effects#data-fetching">Fetching data without effects</a> shows the race an
          effect fetch can lose and the cleanup that prevents it.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          Don’t make a Client Component async to read a promise. Start the promise on the server and unwrap it in
          the Client Component with <Code>use()</Code>, as in{" "}
          <a href="#use-promise">the lesson on passing promises to the client</a>.
        </p>
      </Callout>
    </Lesson>
  );
}
