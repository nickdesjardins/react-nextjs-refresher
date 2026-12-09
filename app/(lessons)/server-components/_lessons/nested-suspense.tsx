import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, lessonProps, serverComponentsModule } from "@/lib/modules";
import { ParallelVersion, WaterfallVersion } from "../_components/waterfall-vs-parallel";
import { LATENCY_MS } from "../_lib/data";
import { formatCount } from "../_lib/format";
import { RunAgainButton } from "../_demos/run-again-button";

const page = getPage(serverComponentsModule, "/server-components");

const WATERFALL_TOTAL_MS = LATENCY_MS.repository + LATENCY_MS.contributors + LATENCY_MS.issues;

// Then: Pages Router data fetching. Parallel queries, but the page waits for the slowest one.
const THEN_GSSP = `
  // pages/repo.js
  export async function getServerSideProps() {
    // The three queries overlap, but no HTML leaves the server
    // until the slowest one has returned.
    const [repository, contributors, issues] = await Promise.all([
      getRepository(),
      getContributors(),
      getOpenIssues(),
    ]);
    return { props: { repository, contributors, issues } };
  }

  export default function RepoPage({ repository, contributors, issues }) {
    return (
      <>
        <RepositorySummary repository={repository} />
        <ContributorList names={contributors} />
        <IssueList issues={issues} />
      </>
    );
  }
`;

// Now: trimmed from ../_components/waterfall-vs-parallel.tsx.
const NOW_PARALLEL = `
  export function ParallelVersion() {
    return (
      <>
        <Suspense fallback={<PanelSkeleton label="Loading the repository" />}>
          <RepositoryPart />
        </Suspense>
        <Suspense fallback={<PanelSkeleton label="Loading contributors" />}>
          <ContributorsPart />
        </Suspense>
        <Suspense fallback={<PanelSkeleton label="Loading open issues" />}>
          <IssuesPart />
          <Suspense fallback={<PanelSkeleton label="Loading the newest comment" />}>
            <NewestCommentPart />
          </Suspense>
        </Suspense>
      </>
    );
  }

  async function ContributorsPart() {
    await io();
    const { value, startedAt, readyAt } = await timed(getContributors);
    return <PartCard title="Contributors" timing={{ startedAt, readyAt }}>…</PartCard>;
  }
`;

/**
 * Lesson: sequential awaits make a waterfall; parallel work with one boundary
 * per part streams each part when it is ready; nested boundaries reveal from
 * the outside in.
 */
export function NestedSuspenseLesson() {
  return (
    <Lesson {...lessonProps(page, "nested-suspense")}>
      <Prose>
        <p>
          Inside one async component, every <Code>await</Code> waits for the one before it. Three queries written as
          three awaits in a row take the sum of their latencies, and nothing inside their boundary can show until the
          last one returns. That’s a <strong>waterfall</strong>. Sometimes it’s unavoidable because one query needs
          the result of another, but often it’s only the order the lines happen to be in.
        </p>
        <p>
          The fix has two halves. First, start independent work at the same time: async components rendered side by
          side start together, and inside a single component you can start the promises first and await them
          together with <Code>Promise.all</Code>. Second, give each part its own <Code>{"<Suspense>"}</Code>{" "}
          boundary. Each boundary streams in as soon as its own content is ready, in whatever order that happens,
          instead of waiting for the slowest part.
        </p>
        <p>
          Boundaries can also nest, and React reveals them from the outside in: an inner boundary never shows before
          the boundary around it. If its content is ready first, it waits for its parent. If it’s slower, its own
          fallback shows inside the revealed parent until it’s ready.
        </p>
      </Prose>

      <Demo
        title="Three queries as a waterfall and in parallel"
        kind="mixed"
        file={[
          "app/(lessons)/server-components/_components/waterfall-vs-parallel.tsx",
          "app/(lessons)/server-components/_lib/timing.ts",
          "app/(lessons)/server-components/_demos/run-again-button.tsx",
        ]}
        instructions={
          <>
            Reload the page and watch both columns fill in, then read the timings. The server measured each one in
            milliseconds from the moment the request-time work began. The queries take {LATENCY_MS.repository},{" "}
            {LATENCY_MS.contributors} and {LATENCY_MS.issues} ms, and the newest comment takes{" "}
            {LATENCY_MS.newestComment} ms.
          </>
        }
      >
        <div className="grid gap-5">
          <RunAgainButton />
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="grid content-start gap-3">
              <h4 className="font-bold text-ink">Waterfall: three awaits in one boundary</h4>
              <WaterfallVersion />
            </div>
            <div className="grid content-start gap-3">
              <h4 className="font-bold text-ink">Parallel: one boundary per part</h4>
              <ParallelVersion />
            </div>
          </div>
        </div>
      </Demo>

      <KeyPoints>
        <li>
          On reload, the parallel parts appear one after another, at about {LATENCY_MS.repository},{" "}
          {LATENCY_MS.contributors} and {LATENCY_MS.issues} ms. The waterfall shows its skeleton until about{" "}
          {formatCount(WATERFALL_TOTAL_MS)} ms, then everything at once.
        </li>
        <li>
          In the waterfall, each query starts when the previous one finishes, so the start times add up. In the
          parallel column every query starts at about 0 ms.
        </li>
        <li>
          The newest comment is ready at about {LATENCY_MS.newestComment} ms, yet it appears together with the open
          issues at about {LATENCY_MS.issues} ms: its boundary sits inside theirs.
        </li>
        <li>
          “Run both versions again” brings new timings, but the panels keep their old content until the new numbers
          arrive. No skeletons flash.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="One blocking page then, streamed parts now"
        then={{ label: "Promise.all in getServerSideProps", code: THEN_GSSP }}
        now={{
          label: "One async component and one boundary per part",
          code: NOW_PARALLEL,
          note: "Trimmed from the demo’s server file.",
        }}
      >
        <p>
          <Code>getServerSideProps</Code> could already run the queries in parallel, but the page was one unit: no
          HTML left the server until the slowest query returned, and then the whole page hydrated at once. With
          Server Components each part fetches its own data, and each boundary streams and hydrates on its own, so
          the fast parts show up early and the slow ones stop holding the page back.
        </p>
        <p>
          The parts don’t need <Code>Promise.all</Code> here, because sibling components already start together.
          Inside a single component that needs several results, start the promises before the first{" "}
          <Code>await</Code> and await them together instead.
        </p>
      </ThenVsNow>

      <Callout tone="note" title="Why the skeletons don’t come back on “Run again”">
        <p>
          <Code>router.refresh()</Code> updates the page inside a transition, and during a transition React keeps
          content that is already on screen instead of swapping it back to a fallback. It shows the new output once
          it’s ready. Reload the page to watch the boundaries stream in. To make a boundary show its fallback again
          on purpose, give it a new <Code>key</Code>: React treats it as new content.
        </p>
      </Callout>

      <Callout tone="rule">
        <p>
          Await as late as you can, in the component that needs the data, and give that component its own boundary.
          An <Code>await</Code> at the top of a page holds back everything below it.
        </p>
      </Callout>
    </Lesson>
  );
}
