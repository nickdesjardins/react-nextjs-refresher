import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { effectsModule, getPage, lessonProps } from "@/lib/modules";
import { DerivedStateDemo } from "../_demos/derived-list";

const page = getPage(effectsModule, "/effects");

// Then: getDerivedStateFromProps, the class API for state that follows props.
const THEN_DERIVED_STATE_FROM_PROPS = `
  class FilteredHooks extends React.Component {
    state = { prevQuery: "", visible: filterHooks("") };

    // Runs before every render. It needs prevQuery in state
    // to know when the copy is out of date.
    static getDerivedStateFromProps(props, state) {
      if (props.query !== state.prevQuery) {
        return { prevQuery: props.query, visible: filterHooks(props.query) };
      }
      return null;
    }

    render() {
      return <HookList names={this.state.visible} />;
    }
  }
`;

// Now: trimmed from ../_demos/derived-list.tsx.
const NOW_DERIVED = `
  function DerivedList({ query }: { query: string }) {
    // Computed from the current props during render: never out of date.
    const visible = filterHooks(query);

    return <HookList names={visible} />;
  }
`;

/**
 * Lesson: compute values from props and state during render instead of
 * copying them into state with an effect.
 */
export function DerivedStateLesson() {
  return (
    <Lesson {...lessonProps(page, "derived-state")}>
      <Prose>
        <p>
          When a value can be computed from props or state, compute it while rendering. Don’t keep a copy in state and
          update it from an effect. A filtered list, a total, a full name made of two fields: each is a variable in the
          component body, recomputed on every render from the values it depends on.
        </p>
        <p>
          The effect version costs an extra render and commits a stale value. An effect runs after React commits a render,
          so when the input changes, React first commits the new input next to the old list. Then the effect sets the
          new list, and React renders the whole component again. React may let the browser paint that stale commit
          before it processes the update. The log in the demo records every one, whether or not you see it.
        </p>
        <p>
          A derived value can’t disagree with its inputs, because both come from the same render. If computing it is
          expensive, wrap it in <Code>useMemo</Code> to skip the work when the inputs haven’t changed. Filtering a
          short list isn’t expensive, so measure before you reach for it. The{" "}
          <a href="/hooks#memoization">memoization lesson</a> covers when it pays off.
        </p>
      </Prose>

      <Demo
        title="An effect copy next to a derived value"
        kind="client"
        file={["app/(lessons)/effects/_demos/derived-list.tsx", "app/(lessons)/effects/_lib/hook-names.ts"]}
        instructions="Type “effect” in the filter, one letter at a time. Compare the render counts of the two panels and read the stale commit log."
      >
        <DerivedStateDemo />
      </Demo>

      <KeyPoints>
        <li>
          Before you type, the effect copy already shows two renders. Its effect also runs after the first commit, and
          the new array it stores renders the component again.
        </li>
        <li>Each keystroke adds one more render to the effect copy than to the derived list.</li>
        <li>
          Whenever the result changes, the log records a stale commit from the effect copy: the new input next to the
          previous list. The derived list never appears there.
        </li>
        <li>Both lists end up identical. The effect copy needs a second render to get there.</li>
      </KeyPoints>

      <ThenVsNow
        title="Derived state then, a variable now"
        then={{ label: "getDerivedStateFromProps keeping a copy in state", code: THEN_DERIVED_STATE_FROM_PROPS }}
        now={{ label: "A value computed during render", code: NOW_DERIVED, note: "Trimmed from the demo above." }}
      >
        <p>
          Classes had two ways to keep a copy of a prop-based value. <Code>getDerivedStateFromProps</Code> ran before
          every render and needed extra state, here <Code>prevQuery</Code>, to know when to recompute. A{" "}
          <Code>setState</Code> in <Code>componentDidUpdate</Code> rendered twice, though the user never saw the first
          render: React processed that update before the browser painted. Translated to hooks, the copy moves into an
          effect, which runs after the commit, so the stale render can reach the screen.
        </p>
        <p>
          In a function component the body runs on every render, so the derivation needs no lifecycle at all. When it’s
          slow, <Code>useMemo</Code> caches it. The React Compiler can add that memoization for you; this project
          leaves it off, so the advice here applies as written.
        </p>
      </ThenVsNow>

      <Callout tone="rule" title="If you can compute it, don’t store it">
        <p>
          When an effect’s only job is to call a state setter with a value computed from props or state, delete the
          effect and compute the value during render. This project’s lint rules report a synchronous{" "}
          <Code>setState</Code> in an effect body as an error (<Code>react-hooks/set-state-in-effect</Code>). The demo
          turns that rule off on one line, on purpose.
        </p>
      </Callout>
    </Lesson>
  );
}
