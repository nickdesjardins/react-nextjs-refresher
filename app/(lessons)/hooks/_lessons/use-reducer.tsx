import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, hooksModule, lessonProps } from "@/lib/modules";
import { CartDemo } from "../_demos/cart-demo";

const page = getPage(hooksModule, "/hooks");

// Then: a class component. setState merges fields, and every handler repeats the rules.
const THEN_CLASS_CART = `
  class Cart extends React.Component {
    state = { lines: [], coupon: null, couponMessage: null };

    handleRemove = (productId) => {
      this.setState((prev) => {
        const lines = prev.lines.filter((line) => line.productId !== productId);
        // The coupon rule, copied into every handler that changes lines.
        if (prev.coupon && subtotal(lines) < 4000) {
          return { lines, coupon: null, couponMessage: "SAVE10 was removed." };
        }
        return { lines }; // merged: coupon and couponMessage are kept
      });
    };

    handleDecrement = (productId) => {
      // ...the same coupon check, again
    };

    handleApplyCoupon = (code) => {
      this.setState({ coupon: code, couponMessage: null });
    };
  }
`;

// Now: trimmed from ../_lib/cart.ts and ../_demos/cart-demo.tsx.
const NOW_REDUCER = `
  type CartAction =
    | { type: "added"; productId: ProductId }
    | { type: "removed"; productId: ProductId }
    | { type: "coupon_applied"; code: string }
    | { type: "cleared" }; // ...and three more

  function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
      case "removed":
        // withLines() drops the coupon if the subtotal falls under its minimum.
        return withLines(state, without(state.lines, action.productId));
      // ...one case per action
      default: {
        const unhandled: never = action; // stops compiling if a case is missing
        throw new Error(\`Unhandled cart action: \${JSON.stringify(unhandled)}\`);
      }
    }
  }

  // In the component
  const [cart, dispatch] = useReducer(cartReducer, initialCart);
  function send(action: CartAction) {
    dispatch(action); // the demo also logs the action and the next state
  }
  send({ type: "removed", productId: line.productId });
`;

/**
 * Lesson: when several values change together, a reducer keeps every
 * state change in one pure, typed, testable function.
 */
export function UseReducerLesson() {
  return (
    <Lesson {...lessonProps(page, "use-reducer")}>
      <Prose>
        <p>
          <Code>useState</Code> is enough while each piece of state changes on its own. When one event has to update
          several values at once, the update logic spreads across event handlers, and each handler has to remember the
          same rules. A <strong>reducer</strong> gathers every state change into one pure function: it receives the
          current state and an action describing what happened, and returns the next state.
        </p>
        <p>
          The component calls <Code>{'dispatch({ type: "removed", productId })'}</Code>, and React runs your reducer
          with the current state and that action, then renders with the result. Name actions after what happened
          (“removed”), not after a field to set (“setLines”), and type them as a discriminated union. TypeScript then
          checks each action’s payload, and a <Code>never</Code> check in the <Code>default</Code> branch turns a
          forgotten case into a type error the moment you add an action.
        </p>
        <p>
          Because a reducer is a plain function, the rules that tie values together live in one place, and you can
          test them without rendering anything. In the demo, removing items can push the subtotal under the coupon’s
          minimum. The reducer drops the coupon in the same update, whichever button caused it.
        </p>
        <p>
          Stay with several <Code>useState</Code> calls when the values are independent: a search box and a dark mode
          switch don’t need a reducer. Reach for <Code>useReducer</Code> when one event changes several values, when
          the next state depends on the current one in more than a line or two, or when you want those rules under
          unit tests.
        </p>
      </Prose>

      <Demo
        title="A cart driven by typed actions"
        kind="client"
        file={["app/(lessons)/hooks/_demos/cart-demo.tsx", "app/(lessons)/hooks/_lib/cart.ts"]}
        instructions="Add products until the subtotal reaches $40, apply SAVE10, then remove items until it drops under. Watch the log: every click dispatches one action."
      >
        <CartDemo />
      </Demo>

      <KeyPoints>
        <li>
          Each click logs one action and the state it produced. All seven action types go through the same{" "}
          <Code>cartReducer</Code>.
        </li>
        <li>
          SAVE10 is rejected under $40. Apply it at $40 or more, then remove items: the coupon disappears in the
          same update that changed the lines, with a message saying why.
        </li>
        <li>
          Press + on a product that is already at 5. The reducer returns the same state object, the log says so, and
          the render counter doesn’t move: React skips the re-render when the state is unchanged.
        </li>
        <li>
          The totals are never stored. They’re computed from the lines on every render, so they can’t drift out of
          sync.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Merged class state then, a reducer now"
        then={{ label: "this.setState in every handler", code: THEN_CLASS_CART }}
        now={{ label: "useReducer with a typed action union", code: NOW_REDUCER, note: "Trimmed from the demo above." }}
      >
        <p>
          <Code>this.setState</Code> merged the object you passed into the existing state, so each handler touched
          only its own fields, and each one had to remember the coupon rule. A reducer receives every event in one
          function, so the rule exists once and runs whichever button caused the change. Note that neither{" "}
          <Code>useState</Code> nor <Code>useReducer</Code> merges: you return the whole next state, usually by
          spreading the old one.
        </p>
        <p>
          If you used Redux, this is the same reducer idea, scoped to one component. The union type does the job of
          action-type constants and action creators: TypeScript rejects a misspelled type or a missing payload. And
          there’s no <Code>connect()</Code>: the component gets state and <Code>dispatch</Code> straight from the
          hook.
        </p>
      </ThenVsNow>

      <Callout tone="tip">
        <p>
          To let deeper components change the cart, pass <Code>dispatch</Code> down or put it in context. React keeps
          the same <Code>dispatch</Code> function for the component’s whole life, so passing it never defeats{" "}
          <Code>memo</Code> or changes an effect’s dependencies. <a href="/concurrent#context">The context lesson</a>{" "}
          shows the provider side.
        </p>
      </Callout>
    </Lesson>
  );
}
