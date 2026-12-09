import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, hooksModule, lessonProps } from "@/lib/modules";
import { SnapshotCounter } from "../_demos/snapshot-counter";

const page = getPage(hooksModule, "/hooks");

// Then: class component state, the only way to hold state before hooks (React 16.8).
const THEN_CLASS_STATE = `
  class Counter extends React.Component {
    state = { count: 0 };

    handleClick = () => {
      // this.state doesn't change until the next render: this adds 1, not 3.
      this.setState({ count: this.state.count + 1 });
      this.setState({ count: this.state.count + 1 });
      this.setState({ count: this.state.count + 1 });
    };

    render() {
      return <button onClick={this.handleClick}>{this.state.count}</button>;
    }
  }
`;

// Now: trimmed from ../_demos/snapshot-counter.tsx.
const NOW_UPDATER = `
  function Counter() {
    const [count, setCount] = useState(0);

    function addThreeWithUpdater() {
      // Each updater receives the result of the one before it: +3.
      setCount((c) => c + 1);
      setCount((c) => c + 1);
      setCount((c) => c + 1);
    }

    return <button onClick={addThreeWithUpdater}>{count}</button>;
  }
`;

/**
 * Lesson: every render sees its own state, updaters chain, and updates made
 * in one event are batched into one render.
 */
export function StateSnapshotsLesson() {
  return (
    <Lesson {...lessonProps(page, "state-snapshots")}>
      <Prose>
        <p>
          While a component renders, its state doesn’t change. Every render gets its own <Code>count</Code>, and
          every function created during that render, event handlers and timeouts included, sees that value for as
          long as it exists. Calling <Code>setCount</Code> doesn’t change the variable. It asks React for another
          render with a new value.
        </p>
        <p>
          That’s why calling <Code>setCount(count + 1)</Code> three times adds one, not three: all three calls
          compute the same number from the same snapshot. When the next value depends on the current one, pass an{" "}
          <strong>updater function</strong> instead. React queues updaters and runs them in order, and each one
          receives the result of the one before it.
        </p>
        <p>
          Several updates in the same event produce a single render. React has always batched updates inside its own
          event handlers. Since React 18 it also batches them inside timeouts, promises and native event listeners.
        </p>
      </Prose>

      <Demo
        title="Three setters, one render"
        kind="client"
        file="app/(lessons)/hooks/_demos/snapshot-counter.tsx"
        instructions="Click each of the first two buttons and compare how much the count grows. Then click “Read count in 3 seconds” and add to the count before the timer fires."
      >
        <SnapshotCounter />
      </Demo>

      <KeyPoints>
        <li>
          The first button adds 1 per click: all three calls ask for <Code>count + 1</Code> from the same snapshot.
        </li>
        <li>The second button adds 3, because each updater builds on the queued result of the one before.</li>
        <li>The render counter goes up by one per click with either button: the three updates are batched.</li>
        <li>The delayed read prints the count from the render that scheduled it, not the latest count.</li>
      </KeyPoints>

      <ThenVsNow
        title="Class state then, hook state now"
        then={{ label: "this.setState in a class component", code: THEN_CLASS_STATE }}
        now={{ label: "useState with an updater function", code: NOW_UPDATER, note: "Trimmed from the demo above." }}
      >
        <p>
          The snapshot rule isn’t new: <Code>this.state</Code> also stays the same until the next render, and classes
          had an updater form too, <Code>{"this.setState((prev) => …)"}</Code>. What changed is everything around
          it. There’s no <Code>this</Code> to bind, state splits into several <Code>useState</Code> calls instead of
          one merged object, and stateful logic can move into <a href="#custom-hooks">custom hooks</a>.
        </p>
        <p>
          Class components still run, but most of what React added since hooks arrived in React 16.8, from{" "}
          <Code>useTransition</Code> to <Code>useActionState</Code>, is a hook, and hooks only work in function
          components. Server Components can’t be classes at all.
        </p>
      </ThenVsNow>

      <Callout tone="rule">
        <p>
          Use the updater form whenever the next state is computed from the current state. When the new value
          doesn’t depend on the old one, as in <Code>setName(event.target.value)</Code>, pass the value directly.
        </p>
      </Callout>
    </Lesson>
  );
}
