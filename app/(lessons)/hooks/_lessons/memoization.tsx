import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, hooksModule, lessonProps } from "@/lib/modules";
import { MemoLab } from "../_demos/memo-lab";

const page = getPage(hooksModule, "/hooks");

// Then: PureComponent compares props shallowly; class fields give stable callbacks.
const THEN_PURE_COMPONENT = `
  class ProductList extends React.PureComponent {
    // Skips render when every prop is shallowly equal to the last one.
    render() {
      const { products, onToggleStar } = this.props;
      return products.map((p) => <Row key={p.id} product={p} onToggleStar={onToggleStar} />);
    }
  }

  class Shop extends React.Component {
    state = { products: initialProducts, note: "" };

    // A class field is created once per instance: the same function every render.
    toggleStar = (id) => {
      this.setState((s) => ({ products: toggleStarred(s.products, id) }));
    };

    render() {
      return <ProductList products={this.state.products} onToggleStar={this.toggleStar} />;
    }
  }

  // Custom rules went in shouldComponentUpdate(nextProps, nextState).
`;

// Now: trimmed from ../_demos/memo-lab.tsx, with every switch on.
const NOW_MEMO = `
  const MemoizedProductList = memo(ProductList); // module scope, once

  function MemoLab() {
    const [products, setProducts] = useState(INITIAL_PRODUCTS);
    const [query, setQuery] = useState("");

    const toggleStar = useCallback((id: string) => {
      setProducts((current) => toggleStarred(current, id));
    }, []);

    const visible = useMemo(() => filterProducts(products, query), [products, query]);

    return <MemoizedProductList products={visible} onToggleStar={toggleStar} />;
  }
`;

/**
 * Lesson: memo skips a child's render when its props are unchanged, and
 * useCallback/useMemo keep props unchanged. Without the React Compiler, you
 * write all three by hand.
 */
export function MemoizationLesson() {
  return (
    <Lesson {...lessonProps(page, "memoization")}>
      <Prose>
        <p>
          When a component re-renders, React re-renders its children too, whether their props changed or not. That’s
          correct by default and usually cheap. When a child is slow to render, wrap it in <Code>memo</Code>: it then
          skips a re-render when every prop is the same as last time, compared one by one with{" "}
          <Code>Object.is</Code>.
        </p>
        <p>
          The catch is that “the same” means the same object. A function or an array created during render is new
          every time, so passing one defeats <Code>memo</Code> on every render. <Code>useCallback</Code> returns the
          same function until one of its dependencies changes, and <Code>useMemo</Code> does the same for a computed
          value. That also makes <Code>useMemo</Code> the way to skip an expensive calculation whose inputs didn’t
          change.
        </p>
        <p>
          This project doesn’t enable the React Compiler, so the switches below change real behavior. With{" "}
          <Code>babel-plugin-react-compiler</Code> installed and <Code>reactCompiler: true</Code> in{" "}
          <Code>next.config.ts</Code>, the compiler memoizes components and values automatically when Next compiles
          your code, and <Code>useMemo</Code> and <Code>useCallback</Code> become escape hatches you rarely need.
          Its lint rules already run here: they’re the ones that reject reading <Code>ref.current</Code> during
          render.
        </p>
      </Prose>

      <Demo
        title="Three switches between a keystroke and a slow list"
        kind="client"
        file={["app/(lessons)/hooks/_demos/memo-lab.tsx", "app/(lessons)/hooks/_lib/products.ts"]}
        instructions="Type a letter in the filter, then type in the note and watch the counters and the timing. Turn the switches on from top to bottom, typing in the note after each one."
      >
        <MemoLab />
      </Demo>

      <KeyPoints>
        <li>
          With <Code>memo</Code> alone, the list still re-renders on every keystroke in the note: the inline callback
          and the freshly filtered array are new props each time.
        </li>
        <li>
          <Code>memo</Code> plus <Code>useCallback</Code> still isn’t enough, because the array is new on every
          render. Only with all three switches on does the list’s render count stay put while you type in the note.
        </li>
        <li>
          <Code>useMemo</Code> on its own stops the filter from re-running: the filter count stays put and the time
          per keystroke drops, even though the list still re-renders.
        </li>
        <li>
          Typing in the filter or starring a product re-renders the list even with every switch on. Its props really
          changed, and <Code>memo</Code> never blocks a real change.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="PureComponent then, memo and useCallback now"
        then={{ label: "PureComponent and a class field callback", code: THEN_PURE_COMPONENT }}
        now={{ label: "memo, useCallback and useMemo", code: NOW_MEMO, note: "Trimmed from the demo, with every switch on." }}
      >
        <p>
          <Code>PureComponent</Code> did what <Code>memo</Code> does, comparing props shallowly (and state too) to skip
          a render. Classes got stable callbacks almost for free, because a class field arrow function is created
          once per instance. A function component creates new functions on every render, which is why{" "}
          <Code>useCallback</Code> exists.
        </p>
        <p>
          For a custom comparison, <Code>memo</Code> takes a second argument,{" "}
          <Code>{"memo(Component, (prevProps, nextProps) => boolean)"}</Code>, which returns true when the props
          count as equal. Note that it’s the opposite of <Code>shouldComponentUpdate</Code>, which returned true to
          render.
        </p>
      </ThenVsNow>

      <Callout tone="rule">
        <p>
          Memoize where you’ve seen a slow render, not everywhere. When you do wrap a component in <Code>memo</Code>,
          make every prop stable: functions with <Code>useCallback</Code>, objects and arrays with{" "}
          <Code>useMemo</Code>, or pass primitives instead. One unstable prop undoes the rest.
        </p>
      </Callout>
    </Lesson>
  );
}
