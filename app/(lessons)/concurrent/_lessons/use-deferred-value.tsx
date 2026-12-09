import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { concurrentModule, getPage, lessonProps } from "@/lib/modules";
import { DeferredSearch } from "../_demos/deferred-search";
import { SavedSearch } from "../_demos/saved-search";

const page = getPage(concurrentModule, "/concurrent");

// Then: debounce the slow part with an effect and a timer.
const THEN_DEBOUNCE = `
  function Search() {
    const [query, setQuery] = useState("");
    const [listQuery, setListQuery] = useState("");

    // Wait for a pause in typing, then render the slow list.
    useEffect(() => {
      const timer = setTimeout(() => setListQuery(query), 300);
      return () => clearTimeout(timer);
    }, [query]);

    return (
      <>
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
        <SlowLog query={listQuery} />
      </>
    );
  }
`;

// Now: trimmed from ../_demos/deferred-search.tsx and ../_demos/slow-log.tsx.
const NOW_DEFERRED = `
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const listQuery = defer ? deferredQuery : query;
  const isStale = listQuery !== query;

  // In the returned JSX:
  <Input
    type="search"
    value={query}
    onChange={(event) => {
      setQuery(event.target.value);
    }}
  />
  <div
    aria-busy={isStale}
    className={cx(
      "rounded-lg border border-rule bg-surface p-4 transition-opacity",
      isStale ? "opacity-50 delay-200 duration-200" : "duration-0",
    )}
  >
    <SlowLog query={listQuery} lines={lines} rounds={rounds} />
  </div>

  // slow-log.tsx: React skips it while its props are unchanged.
  export const SlowLog = memo(SlowLogImpl);
`;

/**
 * Lesson: render the slow part from a deferred copy of the value, so the
 * urgent version (the input's text) never waits for it.
 */
export function UseDeferredValueLesson() {
  return (
    <Lesson {...lessonProps(page, "use-deferred-value")}>
      <Prose>
        <p>
          A transition needs a setter you can wrap, and that rules out two common cases. A search box has to show
          every keystroke at once, so its state can’t be a transition. And a value that reaches your component as a
          prop, or from another hook, has no setter for you to wrap.
        </p>
        <p>
          <Code>useDeferredValue(query)</Code> handles both. It returns a version of the value that’s allowed to lag
          behind. On each keystroke React renders first with the old deferred value, so the input updates right away
          while the slow list, whose props haven’t changed, is skipped. Then React renders again in the background with
          the new value. If you type again before that render finishes, React drops it and starts over with the latest
          text.
        </p>
        <p>
          Two details matter. Wrap the slow component in <Code>memo</Code>, or the urgent render re-renders it
          anyway. And compare the value with its deferred version to know when the list is stale, so you can show it,
          for example by dimming the list. There’s no fixed delay: on a fast device the list catches up almost at
          once, and on a slow one it renders less often.
        </p>
        <p>
          On the first render there’s no older value to show, so by default <Code>useDeferredValue</Code> doesn’t
          defer: a component that mounts with an expensive value renders it in full straight away. Pass an initial
          value as the second argument, as in <Code>{'useDeferredValue(query, "")'}</Code>, and the first render uses
          it instead. React then renders the real value in the background.
        </p>
      </Prose>

      <Demo
        title="Search a slow log"
        kind="client"
        file={["app/(lessons)/concurrent/_demos/deferred-search.tsx", "app/(lessons)/concurrent/_demos/slow-log.tsx"]}
        instructions="Type “/api/cart” as fast as you can, then compare the keystroke count with the log’s render count, which starts at 1 for the first render. Then turn the switch off, clear the box and type it again."
      >
        <DeferredSearch />
      </Demo>

      <Demo
        title="Open a saved search"
        kind="client"
        file="app/(lessons)/concurrent/_demos/saved-search.tsx"
        instructions="Open the saved search and read the timeline. Then turn the switch off and open it again: nothing appears until the whole list has rendered."
      >
        <SavedSearch />
      </Demo>

      <KeyPoints>
        <li>
          With the switch on, the input never lags. When you type faster than the log can render, its render count
          rises by less than your keystroke count: React dropped the background renders that your next keystroke made
          stale.
        </li>
        <li>
          With the switch off, every keystroke renders the whole log before the input can update, and the two counts
          climb together.
        </li>
        <li>
          While <Code>query</Code> and <Code>deferredQuery</Code> differ, the log is stale. The demo dims it after 200
          ms, so a log that catches up quickly never flickers.
        </li>
        <li>
          With an initial value, the saved search opens with a placeholder at once and fills in a moment later.
          Without one, the click waits for the full list.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A debounce then, a deferred value now"
        then={{ label: "wait for a pause in typing, then render", code: THEN_DEBOUNCE }}
        now={{
          label: "render the slow part from a value that may lag",
          code: NOW_DEFERRED,
          note: (
            <>
              Trimmed from the first demo above. <Code>defer</Code> is its switch. The ids, counters and empty-state
              text are left out.
            </>
          ),
        }}
      >
        <p>
          A debounce waits for a fixed pause in typing, then renders the list once. A throttle renders at most once
          per interval instead. Either way the delay is a guess: too long on a fast laptop, where the list could have
          kept up, and too short on a slow phone, where the list still freezes the page when it renders.
        </p>
        <p>
          <Code>useDeferredValue</Code> has no delay to tune. React renders the list as soon as it can, in the
          background, and abandons a render when newer input arrives. A debounce still has a job when the slow part
          isn’t rendering: <Code>useDeferredValue</Code> defers what’s displayed, not network requests, so keep
          debouncing those.
        </p>
      </ThenVsNow>

      <Callout tone="rule" title="useTransition or useDeferredValue">
        <p>
          Use <Code>useTransition</Code> when you make the update and can wrap the setter call. Use{" "}
          <Code>useDeferredValue</Code> when the value comes from a prop or another hook, or when its urgent version
          has to stay on screen, like the text in an input. Either way, React renders the slow part as work it can
          interrupt.
        </p>
      </Callout>

      <Callout tone="note">
        <p>
          If the background render suspends while it loads data, React keeps the old value on screen instead of
          showing a Suspense fallback. The next lesson shows the same rule for transitions.
        </p>
      </Callout>
    </Lesson>
  );
}
