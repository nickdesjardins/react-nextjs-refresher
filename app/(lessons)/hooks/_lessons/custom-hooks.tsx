import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { FilePath } from "@/components/lesson/file-path";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, hooksModule, lessonProps } from "@/lib/modules";
import { StopwatchPanels } from "../_demos/stopwatch-panels";

const page = getPage(hooksModule, "/hooks");

// Then: a render-prop component owns the logic; an HOC wraps it; sharing two behaviors nests them.
const THEN_RENDER_PROPS = `
  class Stopwatch extends React.Component {
    state = { elapsedMs: 0, running: false };
    start = () => { /* setInterval, then setState on every tick */ };
    stop = () => { /* clearInterval */ };
    componentWillUnmount() { clearInterval(this.intervalId); }

    render() {
      return this.props.render({ ...this.state, start: this.start, stop: this.stop });
    }
  }

  // An HOC injects the same thing as a prop...
  const withStopwatch = (Component) => (props) => (
    <Stopwatch render={(stopwatch) => <Component {...props} stopwatch={stopwatch} />} />
  );

  // ...and two shared behaviors mean two layers of nesting.
  <Stopwatch render={(stopwatch) => (
    <WindowSize render={(size) => <Panel stopwatch={stopwatch} width={size.width} />} />
  )} />
`;

// Now: trimmed from ../_lib/use-stopwatch.ts and ../_demos/stopwatch-panels.tsx.
const NOW_CUSTOM_HOOK = `
  export function useStopwatch(tickMs = 100) {
    const [state, dispatch] = useReducer(stopwatchReducer, initialStopwatch);
    const running = state.startedAt !== null;

    useEffect(() => {
      if (!running) return;
      const id = window.setInterval(() => dispatch({ type: "ticked", at: performance.now() }), tickMs);
      return () => window.clearInterval(id);
    }, [running, tickMs]);

    function start() {
      dispatch({ type: "started", at: performance.now() });
    }
    // stop() and reset() dispatch the same way

    return { elapsedMs: getElapsedMs(state), running, start, stop, reset };
  }

  function Stopwatch() {
    const { elapsedMs, running, start, stop, reset } = useStopwatch();
    // ...render the time and the buttons
  }
`;

// Now: trimmed from ../_lib/use-typing-test.ts.
const NOW_COMPOSED_HOOK = `
  export function useTypingTest(target: string) {
    const stopwatch = useStopwatch(); // a custom hook calling a custom hook
    const [typed, setTyped] = useState("");
    const done = typed === target;

    function type(next: string) {
      if (done) return;
      if (typed === "" && next !== "") stopwatch.start();
      if (next === target) stopwatch.stop();
      setTyped(next);
    }

    // ...restart() resets both
    return {
      typed, type, done, restart,
      onTrack: target.startsWith(typed),
      elapsedMs: stopwatch.elapsedMs,
    };
  }
`;

/**
 * Lesson: a custom hook moves stateful logic out of a component. Every call
 * has its own state, and hooks compose by calling each other.
 */
export function CustomHooksLesson() {
  return (
    <Lesson {...lessonProps(page, "custom-hooks")}>
      <Prose>
        <p>
          A custom hook is a function whose name starts with <Code>use</Code> and that calls other hooks. It lets
          several components share stateful logic, like the interval and the bookkeeping behind a stopwatch, without
          sharing a wrapper component. The component calls <Code>useStopwatch()</Code> and gets values and functions
          back. It doesn’t know there’s a reducer or an interval inside.
        </p>
        <p>
          Every call is independent. Each component that calls <Code>useStopwatch()</Code> gets its own state and its
          own interval: a hook shares logic, never state. When two components need the same state, lift it up to a
          common parent or put it in <a href="/concurrent#context">context</a>.
        </p>
        <p>
          Hooks compose, because they are functions. <Code>useTypingTest</Code> calls <Code>useStopwatch</Code>,
          which calls <Code>useReducer</Code> and <Code>useEffect</Code>. The rules of hooks apply all the way down:
          call hooks at the top level, never in a condition or a loop, so they run in the same order on every render.
          The <Code>use</Code> prefix is how the linter knows which functions to check.
        </p>
        <p>
          The hook also owns its cleanup. The effect clears the interval when the stopwatch stops, when the
          component unmounts, and when Next hides the page. The components that use it never touch{" "}
          <Code>setInterval</Code>.
        </p>
      </Prose>

      <Demo
        title="One hook, two independent components"
        kind="client"
        file={[
          "app/(lessons)/hooks/_demos/stopwatch-panels.tsx",
          "app/(lessons)/hooks/_lib/use-stopwatch.ts",
          "app/(lessons)/hooks/_lib/use-typing-test.ts",
        ]}
        instructions="Start the stopwatch, then type the sentence in the typing test. Leave the stopwatch running, use the sidebar to visit another page, and come back."
      >
        <StopwatchPanels />
      </Demo>

      <CodeBlock code={NOW_COMPOSED_HOOK} title="useTypingTest builds on useStopwatch" era="now" />

      <KeyPoints>
        <li>
          The two timers never affect each other: each component’s call to <Code>useStopwatch()</Code> has its own
          state and its own interval.
        </li>
        <li>
          The typing test starts its stopwatch on your first keystroke and stops it when the sentence matches. Both
          calls happen in the change handler, so it needs no effect of its own.
        </li>
        <li>
          After you leave through the sidebar and come back, the running stopwatch shows the right time, even though
          it didn’t tick while the page was hidden. The effect’s cleanup cleared the interval, and the hook computes
          elapsed time from when you pressed Start instead of counting ticks.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Render props and HOCs then, a custom hook now"
        then={{ label: "A render-prop class and an HOC around it", code: THEN_RENDER_PROPS }}
        now={{ label: "useStopwatch and a component that calls it", code: NOW_CUSTOM_HOOK, note: "Trimmed from the demo above." }}
      >
        <p>
          Before hooks, sharing stateful logic meant sharing a component. A render-prop component owned the state and
          called your function to render; a higher-order component wrapped yours and injected props. Both still work.
          But every shared behavior adds a layer to the tree, two HOCs can inject props with the same name, and
          combining behaviors nests the render functions.
        </p>
        <p>
          A custom hook gives the same reuse with a function call. The values come back as plain variables you name
          yourself, nothing is added to the component tree, and combining two behaviors is two lines.
        </p>
      </ThenVsNow>

      <Callout tone="tip">
        <p>
          Keep the parts that don’t need React in plain functions and test them directly, as{" "}
          <Code>stopwatchReducer</Code> is tested with made-up times. Test the hook itself with{" "}
          <Code>renderHook</Code> from Testing Library and fake timers, as{" "}
          <FilePath path="app/(lessons)/hooks/_lib/use-stopwatch.test.ts" /> does.
        </p>
      </Callout>
    </Lesson>
  );
}
