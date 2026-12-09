import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, lessonProps, serverComponentsModule } from "@/lib/modules";
import { DateStyleDemo } from "../_components/date-style-demo";

const page = getPage(serverComponentsModule, "/server-components");

// Messages from the rules-of-hooks lint rule (eslint-plugin-react-hooks), quoted word for word.
const LINT_CONDITIONAL_HOOK =
  'React Hook "useContext" is called conditionally. React Hooks must be called in the exact same order in every component render. Did you accidentally call a React Hook after an early return?';
const LINT_USE_IN_TRY = 'React Hook "use" cannot be called in a try/catch block.';

// Then: the three older ways to read a context, none of which can wait until a branch needs the value.
const THEN_CONTEXT_READERS = `
  // A class reads one context through contextType.
  class ReleaseDate extends React.Component {
    static contextType = DateStyleContext;
    render() {
      return <time>{formatDay(this.props.date, this.context)}</time>;
    }
  }

  // Any component can read it with a render prop.
  function ReleaseDateConsumer({ date }) {
    return (
      <DateStyleContext.Consumer>
        {(style) => <time>{formatDay(date, style)}</time>}
      </DateStyleContext.Consumer>
    );
  }

  // A function component reads it with a hook, at the top, on every render.
  function ReleaseCard({ release }) {
    const style = useContext(DateStyleContext);
    const [showDetails, setShowDetails] = useState(false);
    if (!showDetails) return <Summary release={release} />;
    return <Details release={release} style={style} />;
  }

  <DateStyleContext.Provider value={style}>{children}</DateStyleContext.Provider>
`;

// Now: trimmed from ../_demos/date-style.tsx.
const NOW_USE_CONTEXT = `
  "use client";

  export function ReleaseCardWithUse({ release }: ReleaseCardProps) {
    const [showDetails, setShowDetails] = useState(false);
    const header = (
      <CardHeader api="use(DateStyleContext)" release={release} showDetails={showDetails} /* ... */>
        <CommitCounter />
      </CardHeader>
    );

    if (!showDetails) {
      return <CardFrame label="Card that reads the context with use()">{header}</CardFrame>;
    }

    // A hook can't come after an early return. use() can: React reads the
    // context only on renders that get this far.
    const style = use(DateStyleContext);
    return (
      <CardFrame label="Card that reads the context with use()">
        {header}
        <ReleaseDetails release={release} style={style} />
      </CardFrame>
    );
  }

  // In DateStyleProvider, the context itself is the provider:
  <DateStyleContext value={style}>{children}</DateStyleContext>
`;

// Now: trimmed from ../_demos/date-style.tsx and ../_components/date-style-demo.tsx.
const NOW_SERVER_CHILDREN = `
  // date-style.tsx ("use client")
  export function DateStyleProvider({ children }: { children: ReactNode }) {
    const [style, setStyle] = useState<DateStyle>("medium");
    return (
      <div className="grid gap-4">
        {/* ...the Short, Medium and Long buttons call setStyle */}
        <DateStyleContext value={style}>{children}</DateStyleContext>
      </div>
    );
  }

  // date-style-demo.tsx (Server Component), without the <Boundary> outlines
  export function DateStyleDemo() {
    const release = RELEASES[0];
    return (
      <DateStyleProvider>
        <ServerReleaseLine release={release} />
        <ReleaseCardWithUse release={release} />
        <ReleaseCardWithUseContext release={release} />
      </DateStyleProvider>
    );
  }
`;

/**
 * Lesson: use(Context) reads a context like useContext, but it can run after
 * an early return or inside a condition. Server Components can't read
 * context, though a client provider can wrap them.
 */
export function UseContextLesson() {
  return (
    <Lesson {...lessonProps(page, "use-context")}>
      <Prose>
        <p>
          In a Client Component, <Code>use</Code> reads a context as well as a promise.{" "}
          <Code>use(DateStyleContext)</Code> returns the value of the nearest provider above the component, or the
          default passed to <Code>createContext</Code> when there is none: the same value{" "}
          <Code>useContext(DateStyleContext)</Code> returns. The difference is where you can call it.{" "}
          <Code>useContext</Code> is a hook, so it runs at the top of the component, in the same order on every
          render. <Code>use</Code> can run inside an <Code>if</Code>, inside a loop, or after an early return.
        </p>
        <p>
          That helps when only one branch needs the value. Each card in the demo shows its release date only while
          “Show details” is on. The <Code>use()</Code> card returns early while its details are hidden and reads the
          context after that return. When a context value changes, React re-renders the components that read it
          during their last render, so the hidden <Code>use()</Code> card is skipped. The <Code>useContext</Code>{" "}
          card reads the context on every render and re-renders with nothing new to show.
        </p>
        <p>
          Server Components can’t read context at all. React’s server build has no <Code>createContext</Code> and no{" "}
          <Code>useContext</Code>, and <Code>use()</Code> there unwraps promises only. A client provider can still
          sit above server content: it receives Server Components as <Code>children</Code>, already rendered on the
          server, and passes them through. In the demo, the line above the cards comes from a Server Component inside
          the provider.
        </p>
      </Prose>

      <Demo
        title="A context read on one branch only"
        kind="mixed"
        file={[
          "app/(lessons)/server-components/_demos/date-style.tsx",
          "app/(lessons)/server-components/_components/date-style-demo.tsx",
        ]}
        instructions="With both cards collapsed, switch between Short, Medium and Long, and watch each card’s render count. Then turn on “Show details” in both cards and switch again."
      >
        <DateStyleDemo />
      </Demo>

      <KeyPoints>
        <li>
          While both cards are collapsed, a new style raises only the <Code>useContext</Code> card’s render count.
          The <Code>use()</Code> card returned before reading the context, so React had no reason to render it.
        </li>
        <li>
          With the details on, both cards read the context, so both re-render when the style changes and both dates
          switch format.
        </li>
        <li>
          The cards are <Code>children</Code> handed over by a Server Component, so the provider’s own state change
          doesn’t re-render them. Only reading the context does.
        </li>
        <li>
          The Server Component’s line keeps the ISO date whichever style you pick: it rendered on the server and
          can’t read the context.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="contextType, Consumer and useContext then, use(Context) now"
        then={{ label: "contextType, <Context.Consumer> and a top-level useContext", code: THEN_CONTEXT_READERS }}
        now={{
          label: "use(Context) after an early return, and <Context value>",
          code: NOW_USE_CONTEXT,
          note: "Trimmed from the demo’s client file.",
        }}
      >
        <p>
          Each older form reads the context unconditionally. A class with <Code>contextType</Code> gets one context
          on <Code>this.context</Code>. <Code>{"<Context.Consumer>"}</Code> works anywhere, at the cost of a render
          prop. <Code>useContext</Code> is the shortest, but as a hook it must run before any early return. If you
          move it below one, the linter stops you: “{LINT_CONDITIONAL_HOOK}”
        </p>
        <p>
          <Code>use</Code> reads the context where you need it. The provider got shorter too: you render the context
          itself, as in <Code>{"<DateStyleContext value={style}>"}</Code>, where older code wrote{" "}
          <Code>{"<DateStyleContext.Provider>"}</Code>. The <Code>.Provider</Code> form still works.
        </p>
      </ThenVsNow>

      <CodeBlock
        code={NOW_SERVER_CHILDREN}
        title="A client provider with server children, trimmed from the demo’s files"
      />

      <Callout tone="gotcha">
        <p>
          Conditional doesn’t mean anywhere. Like a hook, <Code>use</Code> runs only while a component or a custom
          hook renders: not in an event handler or an effect. It can’t sit inside a <Code>try</Code> block either.
          The linter reports “{LINT_USE_IN_TRY}”
        </p>
      </Callout>

      <Callout tone="note" title="Providers and prop drilling">
        <p>
          This lesson covers reading a context. To learn when a context beats passing props down, and how to create
          and provide one, read <a href="/concurrent#context">Context instead of prop drilling</a>. To keep its
          updates cheap, read <a href="/concurrent#context-performance">Keeping context updates cheap</a>.
        </p>
      </Callout>
    </Lesson>
  );
}
