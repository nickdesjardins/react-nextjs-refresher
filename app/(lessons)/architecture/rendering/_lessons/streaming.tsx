import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { StreamingPanels } from "../_components/stream-run";
import { RefreshButton } from "../_demos/refresh-button";

const page = getPage(architectureModule, "/architecture/rendering");

// What React writes into the HTML response for one boundary, simplified from
// this page's own production response (read with fetch and
// Accept-Encoding: identity). The real ids count every boundary on the page,
// so they're shown as 0 here. In the demo, the three panels sit inside one
// more boundary (see stream-run.tsx), so their placeholders arrive in that
// boundary's chunk, right after the shell, rather than in the shell itself.
const WIRE_FORMAT = `
  <!-- First: comment markers around the fallback, and an empty placeholder -->
  <!--$?--><template id="B:0"></template>
  <section aria-label="Fast query" aria-busy="true">
    <p>Waiting for a 500 ms query on the server…</p>
  </section>
  <!--/$-->

  <!-- Later in the same response, when the panel is ready on the server -->
  <div hidden id="S:0">
    <section aria-label="Fast query" aria-busy="false">
      <p>Ready on the server after 518 ms.</p>
    </section>
  </div>
  <script>$RC("B:0","S:0")</script>
`;

// Then: the response waits for the slowest query.
const THEN_BLOCKING = `
  // pages/report.tsx (Pages Router)
  export async function getServerSideProps() {
    // In parallel, but nothing is sent until all three are done.
    const [fast, medium, slow] = await Promise.all([
      getFastStats(),   // 0.5 s
      getMediumStats(), // 1.5 s
      getSlowStats(),   // 2.5 s
    ]);
    return { props: { fast, medium, slow } };
  }

  export default function Report({ fast, medium, slow }) {
    return (
      <main>
        <h1>Report</h1>
        <Panel data={fast} />
        <Panel data={medium} />
        <Panel data={slow} />
      </main>
    );
  }
`;

// Now: trimmed from ../_components/stream-run.tsx.
const NOW_STREAMED = `
  async function SlowPanel({ panel, startedAt }) {
    await io();
    await sleep(panel.delayMs); // stands in for a slow query
    const readyAfterMs = Date.now() - startedAt;

    return (
      <PanelFrame label={panel.label}>
        <p>Ready on the server after {readyAfterMs} ms.</p>
      </PanelFrame>
    );
  }

  // One boundary per panel, so none of them waits for another.
  {STREAM_PANELS.map((panel) => (
    <Suspense key={panel.id} fallback={<PanelSkeleton panel={panel} />}>
      <SlowPanel panel={panel} startedAt={startedAt} />
    </Suspense>
  ))}
`;

/**
 * Lesson: a Suspense boundary splits the response. Its fallback ships in the
 * static shell, and its content streams into the same response when it's
 * ready on the server.
 *
 * Server Component: the demo is ../_components/stream-run.tsx plus one client
 * <RefreshButton>.
 */
export function StreamingLesson() {
  return (
    <Lesson {...lessonProps(page, "streaming")}>
      <Prose>
        <p>
          Streaming is how the holes from the previous lesson get filled. A Suspense fallback is part of the static
          shell, so the browser receives it at the start of the response, along with the layout and everything else
          that could render ahead of time. The server keeps the response open and renders what’s behind each
          boundary. When a boundary’s content is ready, React writes its HTML into the same response, followed by an
          inline script that puts it in place of the fallback. The browser runs that script when it arrives, without
          waiting for the page’s JavaScript bundle or for hydration. There is no client-side fetch: the data was read on
          the server, during the same request.
        </p>
        <p>
          In the HTML, React marks each fallback with comment markers and an empty <Code>{"<template>"}</Code>{" "}
          placeholder. It sends the finished content later as a hidden <Code>{"<div>"}</Code>, followed by a script call
          that moves it into the fallback’s place. Simplified, the fast panel in the demo below travels like this:
        </p>
      </Prose>

      <CodeBlock code={WIRE_FORMAT} lang="html" title="One Suspense boundary in the HTML stream (simplified)" />

      <Prose>
        <p>
          Sibling boundaries don’t wait for each other. Their components start rendering at the same time, so their
          queries run in parallel, and each boundary is revealed when its own content is ready: the page is complete
          after the slowest panel, not after all the delays added up. A boundary nested inside another one is revealed
          only after the outer one. A component that awaits one query before rendering the component that runs the next
          creates a waterfall instead, as{" "}
          <a href="/server-components#nested-suspense">Streaming with nested Suspense boundaries</a> shows. Give each
          fallback the size of the content it stands for, as the skeletons in the demo do, so nothing shifts when the
          content replaces it.
        </p>
        <p>
          <Code>loading.tsx</Code> is the same mechanism for a whole route segment. Next.js nests it inside the
          segment’s <Code>layout.tsx</Code> and wraps the page, <Code>not-found.tsx</Code> and nested layouts in a{" "}
          <Code>{"<Suspense>"}</Code> boundary, with your loading component as the fallback. It doesn’t wrap its own
          segment’s layout, <Code>template.tsx</Code> or <Code>error.tsx</Code>. With Cache Components it’s an ordinary
          boundary. The prerender stops at the nearest boundary above request-time work, so a{" "}
          <Code>loading.tsx</Code> high in the tree turns everything below it into one skeleton, while boundaries close
          to the slow component keep the rest of the page in the shell.{" "}
          <a href="/architecture/routing#loading-and-errors">Loading, error and not-found states</a> shows{" "}
          <Code>loading.tsx</Code> running for real.
        </p>
      </Prose>

      <Demo
        title="Three panels, three Suspense boundaries"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/rendering/_components/stream-run.tsx",
          "app/(lessons)/architecture/rendering/_demos/refresh-button.tsx",
        ]}
        instructions="Click “Stream again”, or reload the browser tab, and watch the order in which the panels fill in."
      >
        <div className="grid gap-5">
          <StreamingPanels />
          <RefreshButton pendingText="Asking the server for a new render…">Stream again</RefreshButton>
        </div>
      </Demo>

      <KeyPoints>
        <li>
          The panels fill in the order their queries finish: fast, medium, then slow. None waits for another, so the
          last one arrives after about the slowest delay, not after all three delays added up.
        </li>
        <li>
          The times in the panels are measured on the server. In the browser, React reveals streamed content in
          batches spaced about 300 ms apart or more, so a panel can appear a moment after its time, and boundaries that
          finish close together appear together.
        </li>
        <li>
          Everything outside the boundaries, such as this lesson’s heading and text, never waits for the queries. Only
          the skeletons are replaced.
        </li>
        <li>
          “Stream again”, like a client-side navigation, fetches no HTML: only the RSC payload, the serialized
          component tree, which streams too. Reloading the tab replays the HTML stream from the first byte,
          placeholders and swap scripts included.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A blocked response then, streamed sections now"
        then={{ label: "getServerSideProps waits for every query before sending anything", code: THEN_BLOCKING }}
        now={{
          label: "Each slow part in its own Suspense boundary",
          code: NOW_STREAMED,
          note: "Trimmed from the demo above.",
        }}
      >
        <p>
          <Code>getServerSideProps</Code> had to finish before React rendered anything, so the response waited for the
          slowest query. <Code>Promise.all</Code> ran the three queries in parallel, but the browser still saw nothing
          for 2.5 seconds, then everything at once. The other option was to send the page without the data and fetch it
          in <Code>useEffect</Code>, which starts the request only after the JavaScript has loaded and hydrated, and
          adds a round trip from the browser.
        </p>
        <p>
          Now each slow part sits in its own Suspense boundary. The shell goes out first, the queries run in parallel on
          the server, and each section streams into the same response as soon as it’s ready.
        </p>
      </ThenVsNow>

      <Callout tone="note" title="Why “Stream again” shows the skeletons again">
        <p>
          <Code>router.refresh()</Code> applies the new payload in a transition, and so does a Server Action that
          updates the page. During a transition React doesn’t switch content that’s already on screen back to its
          fallback. Left alone, the three panels would keep their old content until all three new ones were ready, then
          change together, and the rest of the page would wait with them. <Code>StreamRun</Code> gives the grid a{" "}
          <Code>key</Code> that changes on every request, so React treats the three boundaries as new ones: they show
          their skeletons at once and fill in one by one. The reload buttons in the other lessons refresh the same
          route, so they replay these panels too.
        </p>
      </Callout>

      <Callout tone="gotcha" title="A streamed page is one long HTTP response">
        <p>
          Headers and the status code are sent with the first chunk, so once streaming starts the response is a 200. A{" "}
          <Code>notFound()</Code> inside a streamed boundary still renders the not-found UI, but it adds{" "}
          <Code>{'<meta name="robots" content="noindex">'}</Code> instead of sending a 404, and a{" "}
          <Code>redirect()</Code> there becomes a client-side redirect. With Cache Components the prerendered shell starts
          the response while request-time code is still running, so a request-time 404 has to come from Proxy, which
          runs before the page renders.
        </p>
        <p>
          Anything that buffers the response between the server and the browser undoes streaming. Nginx buffers by
          default, so send an <Code>X-Accel-Buffering: no</Code> header behind it. Some CDNs, serverless platforms and
          compression layers buffer too. To watch the chunks arrive, read the response from a small Node script with{" "}
          <Code>fetch</Code> and an <Code>Accept-Encoding: identity</Code> header, which turns compression off.
        </p>
      </Callout>
    </Lesson>
  );
}
