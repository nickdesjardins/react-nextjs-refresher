import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, lessonProps, serverComponentsModule } from "@/lib/modules";
import { ReportDemo } from "../_components/report-demo";

const page = getPage(serverComponentsModule, "/server-components");

// Then: a hand-written class error boundary (React 16 to 18, and still the only kind React itself offers).
const THEN_CLASS_BOUNDARY = `
  class ErrorBoundary extends React.Component {
    state = { error: null };

    static getDerivedStateFromError(error) {
      return { error }; // show the fallback on the next render
    }

    componentDidCatch(error, info) {
      logErrorToService(error, info.componentStack);
    }

    render() {
      if (this.state.error) {
        return (
          <div role="alert">
            <p>Something went wrong.</p>
            <button onClick={() => this.setState({ error: null })}>Try again</button>
          </div>
        );
      }
      return this.props.children;
    }
  }
`;

// Now: trimmed from ../_demos/report-boundary.tsx.
const NOW_CATCH_ERROR = `
  // Client code: report-panel.tsx, a "use client" file, imports it.
  // A boundary that Server Components import needs "use client" itself.
  import { catchError, type ErrorInfo } from "next/error";

  function ReportFallback(props: { log: EventLogStore }, { error, retry, reset }: ErrorInfo) {
    return <ReportErrorPanel error={error} retry={retry} reset={reset} log={props.log} />;
  }

  export const ReportBoundary = catchError(ReportFallback);

  function ReportErrorPanel({ retry, reset }: ReportErrorPanelProps) {
    const [isPending, startTransition] = useTransition();
    return (
      <div aria-busy={isPending}>
        <div role="alert">
          <p>The weekly report failed to load.</p>
        </div>
        <Button onClick={() => startTransition(() => retry())}>Try again</Button>
        <Button onClick={() => reset()}>Reset without re-fetching</Button>
      </div>
    );
  }
`;

// Now: trimmed from ../_components/report-demo.tsx and ../_demos/report-panel.tsx.
const NOW_WIRING = `
  // report-demo.tsx (Server Component)
  export function ReportDemo() {
    const reportPromise = getWeeklyReport(); // started, not awaited
    return (
      <ReportPanel>
        <Suspense fallback={<PanelSkeleton label="Loading the weekly report" />}>
          <ReportCard reportPromise={reportPromise} />
        </Suspense>
      </ReportPanel>
    );
  }

  // report-panel.tsx ("use client"): the boundary wraps the server-rendered children
  <ReportBoundary log={events}>{children}</ReportBoundary>
`;

// Now: trimmed from ../error.tsx.
const NOW_ERROR_FILE = `
  "use client"; // Error boundaries must be Client Components.

  export default function ServerComponentsError({ error, retry }: { error: unknown; retry: () => void }) {
    return (
      <div>
        <div role="alert">
          <h1>This page failed to render</h1>
        </div>
        <Button onClick={() => retry()}>Try again</Button>
      </div>
    );
  }
`;

/**
 * Lesson: a failing streamed part is replaced by its nearest error boundary,
 * catchError builds that boundary in a client file, and retry() re-renders
 * on the server where reset() does not.
 */
export function ErrorsLesson() {
  return (
    <Lesson {...lessonProps(page, "errors")}>
      <Prose>
        <p>
          When a component throws while rendering, React looks for the nearest <strong>error boundary</strong> above
          it and renders that boundary’s fallback in place of the subtree. That includes a promise that rejects:{" "}
          <Code>use()</Code> throws the rejection, as if the component had thrown it. Everything outside the boundary
          stays on screen and keeps working. The page has already started streaming with a 200 status, so the failure
          is handled inside the page; the status code can’t change any more.
        </p>
        <p>
          React itself still offers error boundaries only as class components. Next.js gives you two ways to get one
          without writing the class. The <Code>error.tsx</Code> file convention puts a boundary around a route segment.{" "}
          <Code>catchError</Code> from <Code>next/error</Code> turns a fallback function into a boundary component you
          can place around any part of the tree. Both belong in Client Component files, and both hand the fallback the
          thrown <Code>error</Code>, <Code>retry()</Code> and <Code>reset()</Code>.
        </p>
        <p>
          <Code>retry()</Code> re-fetches and re-renders the boundary’s children inside a transition, so a Server
          Component that failed runs again and creates a new promise. <Code>reset()</Code> only clears the error and
          renders the children again with what they already have, so a promise that already rejected throws again.
          In production, an error that comes from the server reaches the browser with a generic message and a{" "}
          <Code>digest</Code> you can match against the server logs, so never rely on its text in the fallback.
        </p>
      </Prose>

      <Demo
        title="A report that fails on demand"
        kind="mixed"
        file={[
          "app/(lessons)/server-components/_components/report-demo.tsx",
          "app/(lessons)/server-components/_demos/report-panel.tsx",
          "app/(lessons)/server-components/_demos/report-boundary.tsx",
          "app/(lessons)/server-components/_demos/report-card.tsx",
          "app/(lessons)/server-components/_lib/actions.ts",
        ]}
        instructions="Click “Make the next load fail”: a Server Action arms a one-time failure and re-renders the page, so the report’s promise rejects. Click “Reset without re-fetching” first, then “Try again”, and follow the event log."
      >
        <ReportDemo />
      </Demo>

      <KeyPoints>
        <li>
          Only the report switches to its fallback. The button above it, the event log and the rest of the page stay
          on screen and keep working.
        </li>
        <li>
          “Reset without re-fetching” brings the fallback straight back: the children render again with the same
          rejected promise.
        </li>
        <li>
          “Try again” shows a pending label, then the report returns: <Code>retry()</Code> had the server render the
          route again, and the new promise resolved.
        </li>
        <li>
          Arming the failure and “Try again” both re-render the whole route, so request-time values elsewhere on the
          page change too, such as the timings in the nested Suspense demo. The cached “Generated at” stays the same.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A class boundary then, catchError now"
        then={{ label: "class ErrorBoundary with getDerivedStateFromError", code: THEN_CLASS_BOUNDARY }}
        now={{
          label: "catchError from next/error, with retry()",
          code: NOW_CATCH_ERROR,
          note: "Trimmed from the demo’s boundary file.",
        }}
      >
        <p>
          The class still works, and since React has no hook for error boundaries, a boundary you write yourself is
          still a class. Its “Try again” can only clear the error, like <Code>reset()</Code>: if the data was wrong,
          the child had to fetch again on its own, usually from an effect. With Server Components the data comes from
          the server render, so <Code>retry()</Code> asks the server for a new one.
        </p>
        <p>
          <Code>catchError</Code> also knows about the router. <Code>redirect()</Code> and <Code>notFound()</Code>{" "}
          work by throwing special errors, and <Code>catchError</Code> lets them through to Next.js instead of
          treating them as failures, where a hand-written class would catch them. It also clears its error state
          when you navigate to another route.
        </p>
      </ThenVsNow>

      <CodeBlock
        code={NOW_WIRING}
        title="The demo’s wiring: the server starts the promise, the client boundary wraps it"
      />

      <Prose className="mt-6">
        <p>
          For a whole route segment, the file convention does the same job. This page has one:{" "}
          <Code>error.tsx</Code> next to <Code>page.tsx</Code> catches anything that the closer boundaries miss and
          replaces the page, while the lessons layout and its sidebar stay.
        </p>
      </Prose>
      <CodeBlock code={NOW_ERROR_FILE} title="app/(lessons)/server-components/error.tsx (trimmed)" className="mt-4" />

      <Callout tone="gotcha">
        <p>
          Error boundaries catch errors thrown while rendering. An error inside an event handler or a timeout runs
          after rendering and never reaches them: catch it there and keep it in state. An unhandled error thrown
          inside <Code>startTransition</Code> from <Code>useTransition</Code> does reach the nearest boundary.
        </p>
      </Callout>

      <Callout tone="rule">
        <p>
          Throw for the unexpected, return for the expected. A failed validation or a missing record is part of
          normal operation: return it as a value (or call <Code>notFound()</Code>), and keep error boundaries for
          bugs and outages.
        </p>
      </Callout>
    </Lesson>
  );
}
