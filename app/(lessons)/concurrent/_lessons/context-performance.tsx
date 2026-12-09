import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { concurrentModule, getPage, lessonProps } from "@/lib/modules";
import { CartDemo } from "../_demos/cart-demo";

const page = getPage(concurrentModule, "/concurrent");

// Then: one app-wide context, with a new object as its value on every render.
const THEN_APP_CONTEXT = `
  const AppContext = React.createContext(null);

  class AppProvider extends React.Component {
    state = { user: null, cart: [], theme: "light" };

    render() {
      // Everything in one value, rebuilt on every render:
      // any change re-renders every consumer in the app.
      return (
        <AppContext.Provider
          value={{ ...this.state, setState: this.setState.bind(this) }}
        >
          {this.props.children}
        </AppContext.Provider>
      );
    }
  }
`;

// Now: trimmed from ../_demos/cart-context.tsx (SplitCartProvider, both switches on).
const NOW_SPLIT = `
  const CartStateContext = createContext<CartState | null>(null);
  const CartActionsContext = createContext<CartActions | null>(null);

  function CartProvider({ children }: { children: ReactNode }) {
    const [items, dispatch] = useReducer(cartReducer, []);

    const state = useMemo(() => ({ items }), [items]);
    const actions = useMemo(() => ({
      addItem: () => dispatch({ type: "add" }),
      emptyCart: () => dispatch({ type: "clear" }),
    }), []);

    return (
      <CartStateContext value={state}>
        <CartActionsContext value={actions}>{children}</CartActionsContext>
      </CartStateContext>
    );
  }
`;

const RESULTS: { switches: string; add: string; rerender: string }[] = [
  { switches: "Both off", add: "CartCount, CartButtons", rerender: "CartCount, CartButtons" },
  { switches: "Memoize only", add: "CartCount, CartButtons", rerender: "Nothing" },
  { switches: "Split only", add: "CartCount, CartButtons", rerender: "CartCount, CartButtons" },
  { switches: "Both on", add: "CartCount", rerender: "Nothing" },
];

/**
 * Lesson: every consumer re-renders when the provided value changes, so give
 * the value a stable identity and split what changes at different rates.
 */
export function ContextPerformanceLesson() {
  return (
    <Lesson {...lessonProps(page, "context-performance")}>
      <Prose>
        <p>
          Every component that reads a context re-renders when its provider receives a different value. React
          compares the old and new values with <Code>Object.is</Code>, and <Code>memo</Code> doesn’t block it: a
          memoized component that reads the context still re-renders.
        </p>
        <p>
          The usual trap is an object literal. <Code>{"<CartContext value={{ items, addItem }}>"}</Code> builds a new
          object, with new functions inside, every time the provider’s component renders. The value is different
          even when nothing in it changed, so every consumer re-renders, even on renders that had nothing to do with
          the cart.
        </p>
        <p>There are four fixes, and they combine:</p>
        <ul>
          <li>
            <strong>Memoize the value</strong> with <Code>useMemo</Code>, and functions with{" "}
            <Code>useCallback</Code>, so the value only changes when its contents do.
          </li>
          <li>
            <strong>Split state and actions</strong> into two contexts. Components that only call{" "}
            <Code>addItem</Code> read the actions context, which, once memoized, never changes.
          </li>
          <li>
            <strong>Keep fast-changing values out of wide contexts.</strong> The text of an input or a timer’s tick
            belongs in local state or a narrow context, not in one that half the app reads.
          </li>
          <li>
            <strong>Pass the subtree as children.</strong> When the provider’s component re-renders, the children it
            received are the same elements as before, so React skips them. Only consumers of a changed value
            re-render.
          </li>
        </ul>
        <p>
          The React Compiler memoizes values like these automatically when you turn it on. This project leaves it
          off, so the manual fixes apply here.
        </p>
      </Prose>

      <Demo
        title="Who re-renders when the cart changes"
        kind="client"
        file={["app/(lessons)/concurrent/_demos/cart-context.tsx", "app/(lessons)/concurrent/_demos/cart-demo.tsx"]}
        instructions="With both switches off, press “Re-render the provider” and watch the consumers’ counters. Then try each combination of switches with both buttons and compare the counters with the table below."
      >
        <CartDemo />
      </Demo>

      <div className="my-6 overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
          <caption className="mb-2 text-left font-bold text-ink">Consumers that re-render, by switch combination</caption>
          <thead>
            <tr className="border-b border-rule-strong text-ink">
              <th scope="col" className="py-2 pr-4 font-bold">
                Switches
              </th>
              <th scope="col" className="py-2 pr-4 font-bold">
                After “Add an item”
              </th>
              <th scope="col" className="py-2 font-bold">
                After “Re-render the provider”
              </th>
            </tr>
          </thead>
          <tbody className="text-ink-2">
            {RESULTS.map((row) => (
              <tr key={row.switches} className="border-b border-rule">
                <th scope="row" className="py-2 pr-4 font-semibold text-ink">
                  {row.switches}
                </th>
                <td className="py-2 pr-4">{row.add}</td>
                <td className="py-2">{row.rerender}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-sm text-ink-3">
          The provider re-renders after both buttons. <Code>{"<ProductBlurb>"}</Code> never does.
        </p>
      </div>

      <KeyPoints>
        <li>
          With both switches off, “Re-render the provider” re-renders both consumers even though the cart didn’t
          change.
        </li>
        <li>
          “Memoize the value” stops that. Adding an item still re-renders <Code>{"<CartButtons>"}</Code>, which never
          shows the items, because one context couples it to them.
        </li>
        <li>
          Splitting alone changes nothing: two new objects still differ on every render. Split and memoized,{" "}
          <Code>{"<CartButtons>"}</Code> stops re-rendering, even when you click its own button.
        </li>
        <li>
          <Code>{"<ProductBlurb>"}</Code> stays at 1 render in every combination. It reads no context and arrives as{" "}
          <Code>children</Code>.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="One app-wide context then, split and memoized contexts now"
        then={{ label: "a single context value rebuilt on every render", code: THEN_APP_CONTEXT }}
        now={{
          label: "state and actions in two memoized contexts",
          code: NOW_SPLIT,
          note: "Trimmed from the demo above, with both switches on.",
        }}
      >
        <p>
          One context for the whole app was a common way out of prop drilling, and every change re-rendered every
          consumer. State libraries such as Redux answered with selectors: <Code>connect</Code> re-rendered a
          component only when the slice it selected changed.
        </p>
        <p>
          With plain context you get much of that by shaping the values: one context per kind of change, each value
          memoized so its identity only changes when its contents do. Components that only trigger changes, like
          buttons, then stop re-rendering when the data changes.
        </p>
      </ThenVsNow>

      <Callout tone="tip">
        <p>
          Measure before you optimize. A few extra renders of small components cost little. These fixes pay off when
          a context is read by many components, or when its consumers are expensive to render.
        </p>
      </Callout>
    </Lesson>
  );
}
