import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, lessonProps, serverComponentsModule } from "@/lib/modules";
import { DiscussionDemo } from "../_components/discussion-demo";
import { LATENCY_MS } from "../_lib/data";

const page = getPage(serverComponentsModule, "/server-components");

// Then: the client fetches after hydration, so the request starts as late as it possibly can.
const THEN_FETCH_AFTER_HYDRATION = `
  function Discussion() {
    const [comments, setComments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
      // Runs after the bundle has loaded, the page has hydrated
      // and this component has mounted.
      fetch("/api/comments")
        .then((res) => res.json())
        .then((data) => {
          setComments(data);
          setIsLoading(false);
        });
    }, []);

    if (isLoading) return <Spinner />;
    return <CommentList comments={comments} filter={filter} onFilterChange={setFilter} />;
  }
`;

// Now: trimmed from ../_components/discussion-demo.tsx and ../_demos/comment-browser.tsx.
const NOW_USE_PROMISE = `
  // discussion-demo.tsx (Server Component)
  export function DiscussionDemo() {
    const commentsPromise = getDiscussion(); // started, not awaited
    return (
      <Suspense fallback={<PanelSkeleton label="Loading comments" />}>
        <CommentBrowser commentsPromise={commentsPromise} />
      </Suspense>
    );
  }

  // comment-browser.tsx ("use client")
  export function CommentBrowser({ commentsPromise }: Props) {
    const comments = use(commentsPromise);
    return <CommentExplorer comments={comments} />;
  }
`;

/**
 * Lesson: start a query on the server, pass the pending promise to a Client
 * Component, and unwrap it there with use() under Suspense.
 */
export function UsePromiseLesson() {
  return (
    <Lesson {...lessonProps(page, "use-promise")}>
      <Prose>
        <p>
          Sometimes the component that shows the data has to be a Client Component, because it holds state or
          handles events. It still doesn’t have to fetch. Start the query in a Server Component, don’t await it, and
          pass the promise down as a prop. A promise is one of the values that can cross from server to client: the
          server streams its result to the browser when it resolves.
        </p>
        <p>
          In the Client Component, <Code>use(promise)</Code> reads the value. While the promise is pending, the
          component suspends and the nearest <Code>{"<Suspense>"}</Code> shows its fallback. If the promise rejects,{" "}
          <Code>use()</Code> throws the rejection to the nearest error boundary. Only the component that calls{" "}
          <Code>use()</Code> needs a boundary above it; the promise can pass through any number of components first.
        </p>
        <p>
          The promise has to stay the same from one render to the next, which is why it comes from the server. A
          promise created during a Client Component’s render is a new promise on every render. React keeps using the
          one from the first attempt, and in development it logs this once with <Code>console.error</Code>: “A
          component was suspended by an uncached promise. Creating promises inside a Client Component or hook is not
          yet supported, except via a Suspense-compatible library or framework.” Don’t wrap <Code>use()</Code> in a{" "}
          <Code>try/catch</Code> either: failures belong to an error boundary.
        </p>
      </Prose>

      <Demo
        title="Comments started on the server, filtered in the browser"
        kind="mixed"
        file={[
          "app/(lessons)/server-components/_components/discussion-demo.tsx",
          "app/(lessons)/server-components/_demos/comment-browser.tsx",
          "app/(lessons)/server-components/_lib/comments.ts",
        ]}
        instructions="Reload the page, then filter and sort the comments. If you have the browser’s Network panel open, notice that no request goes out for them."
      >
        <DiscussionDemo />
      </Demo>

      <KeyPoints>
        <li>
          The skeleton shows first, and the comments replace it about {LATENCY_MS.discussion} ms later, delivered in
          the page’s own stream: the browser never sends a separate request for them.
        </li>
        <li>
          Filtering and sorting are instant and contact nobody: the comments are already in the browser, held by a
          Client Component.
        </li>
        <li>
          The count above the list updates as you filter, from the same array that <Code>use()</Code> returned.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Fetching after hydration then, a server promise now"
        then={{ label: "useEffect fetch once the component mounts", code: THEN_FETCH_AFTER_HYDRATION }}
        now={{
          label: "A promise started on the server, unwrapped with use()",
          code: NOW_USE_PROMISE,
          note: "Trimmed from the demo’s files.",
        }}
      >
        <p>
          The effect version can’t start its request until the browser has downloaded the JavaScript, hydrated the
          page and mounted the component, and only then does the round trip to the API begin. Starting the query
          during the server render removes that wait: the data is already on its way while the page streams, and
          there’s no API route to write for it.
        </p>
        <p>
          You keep what the Client Component is good at. The filter and sort state, the event handlers and the
          instant updates stay in the browser, while the loading state moves into the Suspense fallback.
        </p>
      </ThenVsNow>

      <Callout tone="tip">
        <p>
          When several Client Components need the same promise, pass it once through a context provider and read
          it with <Code>use()</Code> wherever it’s needed. <a href="#use-context">The next lesson</a> covers reading
          context with <Code>use()</Code>.
        </p>
      </Callout>
    </Lesson>
  );
}
