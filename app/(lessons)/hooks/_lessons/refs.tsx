import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, hooksModule, lessonProps } from "@/lib/modules";
import { MeasurePanelDemo } from "../_demos/measure-panel";
import { RefCountDemo } from "../_demos/ref-count";
import { RefFieldsDemo } from "../_demos/ref-fields";

const page = getPage(hooksModule, "/hooks");

// Then: forwardRef to receive a ref, createRef in a class to hold one.
const THEN_FORWARD_REF = `
  const TextField = React.forwardRef((props, ref) => (
    <label>
      {props.label}
      <input ref={ref} defaultValue={props.defaultValue} />
    </label>
  ));

  class Form extends React.Component {
    nameRef = React.createRef();

    focusName = () => {
      this.nameRef.current.focus();
    };

    render() {
      return (
        <>
          <TextField ref={this.nameRef} label="Name" />
          <button onClick={this.focusName}>Focus the name field</button>
        </>
      );
    }
  }
`;

// Now: trimmed from ../_demos/ref-fields.tsx.
const NOW_REF_PROP = `
  function TextField({ ref, label, ...props }: TextFieldProps) {
    const id = useId();
    return (
      <Field label={label} htmlFor={id}>
        <Input ref={ref} id={id} {...props} />
      </Field>
    );
  }

  function RefFieldsDemo() {
    const nameRef = useRef<HTMLInputElement>(null);
    return (
      <>
        <TextField ref={nameRef} label="Name" />
        <Button onClick={() => nameRef.current?.focus()}>Focus the name field</Button>
      </>
    );
  }
`;

// Now: trimmed from ../_demos/ref-fields.tsx.
const NOW_IMPERATIVE_HANDLE = `
  export type SearchHandle = { focus: () => void; clear: () => void };

  function SearchField({ ref, label }: { ref?: Ref<SearchHandle>; label: string }) {
    const id = useId();
    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(
      ref,
      () => ({
        focus: () => inputRef.current?.focus(),
        clear: () => {
          if (inputRef.current) inputRef.current.value = "";
        },
      }),
      [],
    );

    return (
      <Field label={label} htmlFor={id}>
        <Input ref={inputRef} id={id} type="search" />
      </Field>
    );
  }
`;

// Now: trimmed from ../_demos/measure-panel.tsx.
const NOW_REF_CLEANUP = `
  const measure = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      const observer = new ResizeObserver(([entry]) => {
        setWidth(Math.round(entry.contentRect.width));
      });
      observer.observe(node);
      events.log("ref callback ran: ResizeObserver connected", "mount");
      return () => {
        observer.disconnect();
        events.log("ref cleanup ran: ResizeObserver disconnected", "cleanup");
      };
    },
    [events],
  );

  return <div ref={measure}>…</div>;
`;

/**
 * Lesson: refs hold DOM nodes and values that must not trigger renders.
 * In React 19, ref is a regular prop and ref callbacks can return a cleanup.
 */
export function RefsLesson() {
  return (
    <Lesson {...lessonProps(page, "refs")}>
      <Prose>
        <p>
          A ref is a box with a <Code>current</Code> property that React keeps for the whole life of the component.
          Writing to <Code>ref.current</Code> doesn’t render anything, and React doesn’t watch it. That makes
          refs right for two jobs: holding a DOM node, and holding a value that your event handlers and effects need
          but the screen doesn’t show, such as an interval id or a count you read on demand.
        </p>
        <p>
          The rule that keeps refs safe: read and write <Code>ref.current</Code> in event handlers and effects, never
          while rendering. A render has to be a pure calculation from props and state; in development, Strict Mode
          even renders every component twice to expose code that isn’t. This project’s lint setup enforces the rule
          with <Code>react-hooks/refs</Code>.
        </p>
        <p>
          In React 19, <Code>ref</Code> is a regular prop on function components. Destructure it like any other prop
          and pass it to an element, with no wrapper. When you’d rather not hand the parent the whole DOM node,{" "}
          <Code>useImperativeHandle</Code> takes that same <Code>ref</Code> prop and exposes a smaller object of your
          choosing.
        </p>
      </Prose>

      <Demo
        title="Refs to DOM nodes, passed as props"
        kind="client"
        file="app/(lessons)/hooks/_demos/ref-fields.tsx"
        instructions="Use the buttons to focus and clear the fields, then log what each ref holds."
      >
        <RefFieldsDemo />
      </Demo>

      <CodeBlock code={NOW_IMPERATIVE_HANDLE} title="SearchField: useImperativeHandle on the ref prop" era="now" />

      <Prose className="mt-8">
        <p>
          A ref is also the place for values that have to survive re-renders without causing them. Changing state asks
          React for a render; changing a ref doesn’t, so the screen only catches up when something else renders.
        </p>
      </Prose>

      <Demo
        title="A count that doesn’t render"
        kind="client"
        file="app/(lessons)/hooks/_demos/ref-count.tsx"
        instructions="Click “Count with a ref” a few times and watch the render counter, then click “Read the ref”. Compare with “Count with state”."
      >
        <RefCountDemo />
      </Demo>

      <Prose>
        <p>
          A ref can also be a function. React calls it with the DOM node when the element mounts, and since React 19
          the function can return a cleanup, which React calls when the element goes away. That makes a ref callback a
          natural home for anything tied to one element, like an observer. Give it a stable identity: a new function
          on every render would be detached and attached again each time.
        </p>
      </Prose>

      <Demo
        title="Measure an element with a ref callback"
        kind="client"
        file="app/(lessons)/hooks/_demos/measure-panel.tsx"
        instructions="Move the width slider: the measured width follows, and the log stays quiet because the callback keeps its identity. Then switch the panel off and on, and watch the log for the callback and its cleanup."
      >
        <MeasurePanelDemo />
      </Demo>

      <CodeBlock code={NOW_REF_CLEANUP} title="A ref callback that returns its cleanup" era="now" />

      <KeyPoints>
        <li>
          “Focus the name field” works because <Code>TextField</Code> passes its <Code>ref</Code> prop straight to the{" "}
          <Code>{"<input>"}</Code>. The log shows the difference: one ref holds an <Code>{"<input>"}</Code> element,
          the other only <Code>{"{ focus, clear }"}</Code>.
        </li>
        <li>
          Counting with the ref leaves the render counter alone. The number appears only when you read the ref, and
          that read is a state update, which costs one render.
        </li>
        <li>
          Switching the panel off runs the cleanup the ref callback returned, which disconnects the observer. In
          development, the log starts with an extra disconnect and reconnect from Strict Mode.
        </li>
        <li>
          Use the sidebar to visit another page, then come back. The log shows a disconnect when you left and a fresh
          connect when you returned: Next keeps the page you leave mounted but hidden, and hiding runs ref cleanups as
          well as effect cleanups. In development, Strict Mode adds one more disconnect and connect on the way back.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="forwardRef then, a ref prop now"
        then={{ label: "forwardRef and createRef in a class", code: THEN_FORWARD_REF }}
        now={{ label: "ref as a regular prop, useRef in the parent", code: NOW_REF_PROP, note: "Trimmed from the first demo." }}
      >
        <p>
          A function component used to have no way to receive a <Code>ref</Code>: React kept it out of the props, so
          you wrapped the component in <Code>forwardRef</Code> to get it as a second argument.{" "}
          <Code>useImperativeHandle</Code> needed the same wrapper. Now <Code>ref</Code> arrives with the other props,
          so there is nothing to wrap, and the component’s props type describes <Code>ref</Code> like any other prop.
        </p>
        <p>
          On the parent side, <Code>useRef</Code> replaces <Code>createRef</Code> and instance fields. It returns the
          same object on every render, which is what lets the ref survive re-renders in a function component.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          With React 19’s types, <Code>{"useRef<HTMLInputElement>()"}</Code> without an argument is a type error. Pass{" "}
          <Code>null</Code>: <Code>{"useRef<HTMLInputElement>(null)"}</Code>. The ref holds <Code>null</Code> until
          React attaches the node, so read it with <Code>?.</Code>, as the demo’s buttons do.
        </p>
      </Callout>

      <Callout tone="note">
        <p>
          <Code>forwardRef</Code> still works and isn’t deprecated yet, but React plans to deprecate it in a future
          release. New components should take <Code>ref</Code> as a prop.
        </p>
      </Callout>
    </Lesson>
  );
}
