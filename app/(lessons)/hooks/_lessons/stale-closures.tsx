import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, hooksModule, lessonProps } from "@/lib/modules";
import { StaleTickers } from "../_demos/stale-tickers";

const page = getPage(hooksModule, "/hooks");

// Then: classes read this.state and this.props when the code runs.
const THEN_CLASS_TICKER = `
  class Ticker extends React.Component {
    state = { count: 0 };

    componentDidMount() {
      // Read when each tick runs, so always current: no stale closure.
      this.intervalId = setInterval(() => {
        this.setState({ count: this.state.count + this.props.step });
      }, 1000);
    }

    componentWillUnmount() {
      clearInterval(this.intervalId);
    }

    // The flip side: this.props is read late here too. If step changes in the
    // next 3 seconds, this saves the new value, not the one you clicked on.
    handleSaveClick = () => {
      setTimeout(() => saveStep(this.props.step), 3000);
    };
  }
`;

// Now: trimmed from ../_demos/stale-tickers.tsx.
const NOW_EFFECT_EVENT = `
  function EffectEventTicker({ step }: { step: number }) {
    const [count, setCount] = useState(0);

    // Always sees the latest render's step, and isn't a dependency.
    const onTick = useEffectEvent(() => {
      setCount((c) => c + step);
    });

    useEffect(() => {
      const id = window.setInterval(() => onTick(), 1000);
      return () => window.clearInterval(id);
    }, []); // Effect Events never go in the dependency array.

    return <TickerCard {...TICKERS.effectEvent} count={count} />;
  }
`;

/**
 * Lesson: a callback that outlives its render keeps that render's values.
 * Fix it with an updater, a dependency, or useEffectEvent.
 */
export function StaleClosuresLesson() {
  return (
    <Lesson {...lessonProps(page, "stale-closures")}>
      <Prose>
        <p>
          Every render creates new functions, and each one closes over the props and state of the render that created
          it. That’s the snapshot rule from <a href="#state-snapshots">the state snapshots lesson</a>, and it’s why the
          delayed read there prints an old count. It turns into a bug when a function outlives its render: the
          callback you give <Code>setInterval</Code> in an effect that runs once keeps the first render’s values for
          as long as the interval runs.
        </p>
        <p>
          Try three fixes, in this order. When the next state depends only on the previous state, an updater
          such as <Code>{"setCount((c) => c + 1)"}</Code> is the whole fix: React passes it the latest state, so the
          closure doesn’t need <Code>count</Code> at all. When the effect should restart because a value changed, list
          that value as a dependency. When the effect should keep running and only read the latest value when it
          fires, read that value in an Effect Event, created with <Code>useEffectEvent</Code> (stable since React
          19.2).
        </p>
        <p>
          Each ticker below adds <Code>step</Code> to its count every second, from an effect with an empty dependency
          array. Only the way its callback reads <Code>count</Code> and <Code>step</Code> differs. The next value
          depends on <Code>step</Code> as well as on the previous count, so the updater fixes the count but not the
          step.
        </p>
      </Prose>

      <Demo
        title="Three tickers, three closures"
        kind="client"
        file="app/(lessons)/hooks/_demos/stale-tickers.tsx"
        instructions="Start the tickers and watch them for a few seconds, then move the step slider. Only the last ticker picks up the new step."
      >
        <StaleTickers />
      </Demo>

      <KeyPoints>
        <li>
          The stale ticker stops at the first step value. Its interval keeps calling{" "}
          <Code>setCount(count + step)</Code> with the first render’s <Code>count</Code>, which is 0, so every tick
          sets the same number.
        </li>
        <li>
          The updater ticker keeps counting but ignores the slider. The updater reads the latest count, while{" "}
          <Code>step</Code> still comes from the first render.
        </li>
        <li>
          The <Code>useEffectEvent</Code> ticker counts and follows the slider, and its interval never restarts: the
          Effect Event reads the latest <Code>step</Code> each time the interval calls it.
        </li>
        <li>
          Use the sidebar to visit another page while they run, then come back. The stale ticker jumps once and
          sticks again, and the updater ticker starts using the current step. Showing the page re-runs each effect,
          with closures from the latest render.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Late reads then, closures now"
        then={{ label: "A class reads this.state and this.props when the code runs", code: THEN_CLASS_TICKER }}
        now={{ label: "An Effect Event reads the latest step", code: NOW_EFFECT_EVENT, note: "Trimmed from the demo above." }}
      >
        <p>
          A class reads <Code>this.state</Code> and <Code>this.props</Code> when the code runs, not when the function
          was created. An interval set up in <Code>componentDidMount</Code> always saw current values, so this bug
          didn’t exist. The price was the opposite bug: a timeout started by a click read whatever props existed when
          it fired, which might no longer match what was on screen when you clicked.
        </p>
        <p>
          Function components keep each render’s values in its closures, which makes event handlers and timeouts
          predictable. Long-lived callbacks are where you have to think about it, and the three fixes above cover
          them.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          Don’t silence <Code>react-hooks/exhaustive-deps</Code> to make an effect run once. The two disabled lines
          in this demo are exactly the bugs it shows. Fix the closure with an updater, a dependency or an Effect Event
          instead.
        </p>
      </Callout>

      <Callout tone="note">
        <p>
          <Code>useEffectEvent</Code> has rules of its own: call the function it returns only from inside effects, and
          never list it as a dependency. <a href="/effects#use-effect-event">The useEffectEvent lesson</a> covers
          them, and when to use it.
        </p>
      </Callout>
    </Lesson>
  );
}
