import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { effectsModule, getPage, lessonProps } from "@/lib/modules";
import { BuyButtonDemo } from "../_demos/buy-button";

const page = getPage(effectsModule, "/effects");

// Then: a lifecycle method that reacts to a flag flipping, whoever flipped it.
const THEN_DID_UPDATE_FLAG = `
  class Product extends React.Component {
    componentDidUpdate(prevProps) {
      // Runs for any update that puts the product in the cart:
      // a click, or a cart restored from the server.
      if (!prevProps.inCart && this.props.inCart) {
        showNotification(\`Purchased: \${this.props.name}\`);
      }
    }

    render() {
      return <button onClick={this.props.onBuy}>Buy</button>;
    }
  }
`;

// Now: trimmed from ../_demos/buy-button.tsx.
const NOW_HANDLER = `
  function ProductWithHandler({ inCart, onBuy, notices }: ProductProps) {
    function handleBuy() {
      onBuy();
      notices.log(NOTICE, "success"); // runs once, because the user clicked
    }

    return <ProductCard inCart={inCart} onBuy={handleBuy} />;
  }
`;

/**
 * Lesson: logic caused by a user action belongs in that action's event
 * handler, not in an effect that watches the state the action changed.
 */
export function EventHandlersLesson() {
  return (
    <Lesson {...lessonProps(page, "event-handlers")}>
      <Prose>
        <p>
          Some code runs because the user did something: bought a product, sent a message, submitted a form. That code
          belongs in the event handler for that action, not in an effect that watches the state the action changed.
        </p>
        <p>
          An effect doesn’t know why the component rendered. It runs because the component committed with certain
          values. Put a “Purchased” notice in an effect that watches <Code>inCart</Code>, and it fires whenever the
          component appears with the product in the cart: after a remount, after a reload with a saved cart, and in this
          app, each time you come back to the page, because Activity runs the page’s effects again when it is shown. In
          development, Strict Mode adds an extra run to each of these.
        </p>
        <p>
          The React docs suggest one question: why does this code run? If the answer is “because the user clicked”, it
          goes in the click handler. If it’s “because the component is on screen”, like a chat connection, it’s an
          effect.
        </p>
      </Prose>

      <Demo
        title="One purchase, two places for the notice"
        kind="client"
        file="app/(lessons)/effects/_demos/buy-button.tsx"
        instructions="Buy the notebook in both versions, then press “Remount both products”. Then visit another page, come back, and compare the two logs."
      >
        <BuyButtonDemo />
      </Demo>

      <KeyPoints>
        <li>A purchase shows the notice once in each version.</li>
        <li>
          A remount leaves the handler version quiet. The effect version shows the notice again, twice in development,
          because a component that mounts with the product in the cart runs its effect.
        </li>
        <li>
          After a visit to another page, the effect version shows the notice again, twice in development: Activity ran
          its effect when the page came back. The handler version’s log doesn’t change.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A flag check then, a handler now"
        then={{ label: "componentDidUpdate watching a flag", code: THEN_DID_UPDATE_FLAG }}
        now={{ label: "The notice in the click handler", code: NOW_HANDLER, note: "Trimmed from the demo above." }}
      >
        <p>
          The class version reacts to a change in props, not to the click, so anything that flips{" "}
          <Code>inCart</Code> shows the notice, such as a cart synced from another tab. Its direct hook translation,
          the effect in the demo, is worse: it also runs on mount, so every remount repeats the notice.
        </p>
        <p>
          The handler knows exactly what happened, so the notice shows once per purchase, whatever else re-renders or
          remounts. When two buttons need the same follow-up, share a function that both handlers call. An effect is
          the wrong way to share it.
        </p>
      </ThenVsNow>

      <Callout tone="note" title="Effects for things that should happen on screen">
        <p>
          Logging a page view because a page was displayed is an effect. Logging a purchase because the user clicked
          Buy is a handler. In this app, effects also run again each time a hidden page is shown. The Next.js guide on
          preserving UI state shows how to track whether an effect has run before.
        </p>
      </Callout>
    </Lesson>
  );
}
