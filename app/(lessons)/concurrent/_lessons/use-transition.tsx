import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { concurrentModule, getPage, lessonProps } from "@/lib/modules";
import { TransitionTabs } from "../_demos/transition-tabs";

const page = getPage(concurrentModule, "/concurrent");

// Then: split the work by hand, with a timer and a loading flag.
const THEN_TIMEOUT = `
  function Tabs() {
    const [selected, setSelected] = useState("overview");
    const [shown, setShown] = useState("overview");
    const [isLoading, setIsLoading] = useState(false);

    function selectTab(next) {
      setSelected(next);
      setIsLoading(true);
      // Give the browser a chance to paint the highlight first. Once
      // the slow render starts, nothing can interrupt it: clicks wait.
      setTimeout(() => {
        setShown(next);
        setIsLoading(false);
      }, 0);
    }
    // ...
  }
`;

// Now: trimmed from ../_demos/transition-tabs.tsx (the switch and the timeline are left out).
const NOW_TRANSITION = `
  const [selected, setSelected] = useState<TabId>("overview");
  const [shown, setShown] = useState<TabId>("overview");
  const [isPending, startTransition] = useTransition();

  function selectTab(next: TabId) {
    setSelected(next); // urgent: the button highlights in this frame
    startTransition(() => {
      setShown(next); // can wait: React renders the panel in the background
    });
  }

  // In the returned JSX:
  <div
    aria-busy={isPending}
    className={cx(
      "min-h-40 rounded-lg border border-rule bg-surface p-4 transition-opacity",
      isPending && "opacity-50",
    )}
  >
    <Panel tab={shown} rows={rows} rounds={rounds} />
  </div>
`;

/**
 * Lesson: mark the expensive update as a transition so the click's own
 * feedback paints at once and the slow render can be interrupted.
 */
export function UseTransitionLesson() {
  return (
    <Lesson {...lessonProps(page, "use-transition")}>
      <Prose>
        <p>
          Every state update so far has been urgent: React renders it to the end before the browser can paint or
          handle the next click. That’s right for the direct feedback of a click, like highlighting the tab you chose.
          It’s wrong for the expensive part, like the panel that tab opens. While a slow panel renders, the whole page
          is frozen.
        </p>
        <p>
          <Code>useTransition</Code> lets you mark that expensive update as one that can wait. It returns{" "}
          <Code>[isPending, startTransition]</Code>. The function you pass to <Code>startTransition</Code> runs right
          away, and React marks every state update made inside it as a transition. React renders transitions in the
          background and keeps the current screen in place until the new one is ready.
        </p>
        <p>
          When an urgent update arrives mid-render, such as another click, React handles it first and then starts the
          transition’s render again with the latest state. If you’ve picked another tab by then, the unfinished panel
          is thrown away and never reaches the screen. <Code>isPending</Code> is <Code>true</Code> from the moment the
          transition starts until its result is on screen: use it to dim the old panel instead of replacing it with a
          spinner.
        </p>
        <p>
          One limit: a transition can’t drive a text input, because the input has to show each keystroke right away.
          For a search box, keep the input’s text in its own urgent state and set a second state, the one the slow
          list reads, inside <Code>startTransition</Code>. Or keep one state and read a lagging copy of it with{" "}
          <Code>useDeferredValue</Code>, the subject of the next lesson.
        </p>
      </Prose>

      <Demo
        title="Tabs with a slow panel"
        kind="client"
        file={[
          "app/(lessons)/concurrent/_demos/transition-tabs.tsx",
          "app/(lessons)/concurrent/_demos/slow-changelog.tsx",
          "app/(lessons)/concurrent/_lib/busy-work.ts",
        ]}
        instructions="Click “Changelog (slow)”, then click “Settings” before the changelog appears, and read the timeline. Turn the switch off and do the same. The race button makes the two clicks for you, 20 ms apart."
      >
        <TransitionTabs />
      </Demo>

      <KeyPoints>
        <li>
          With the switch on, the tab you click highlights at once, long before the changelog is ready. The old panel
          stays on screen, dimmed, while <Code>isPending</Code> reads <Code>true</Code>.
        </li>
        <li>
          Pick “Settings” while the changelog is still rendering, and the timeline shows the Settings panel on screen
          but never the changelog: React dropped the unfinished work.
        </li>
        <li>
          With the switch off, the click waits for the whole changelog. The race button’s 20 ms timer fires late, and
          the timeline shows by how much.
        </li>
        <li>
          Keep the click’s own feedback, like the highlight, outside the transition. Only the expensive update goes
          inside.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A timer and a loading flag then, a transition now"
        then={{ label: "split the update by hand with setTimeout", code: THEN_TIMEOUT }}
        now={{
          label: "the slow update inside startTransition",
          code: NOW_TRANSITION,
          note: "Trimmed from the demo above. The switch and the timeline are left out.",
        }}
      >
        <p>
          Before transitions, every update was urgent, so you split the work by hand. You updated the highlight at
          once and pushed the slow update into a <Code>setTimeout</Code>, so the browser could paint in between. Or
          you debounced it with a helper such as lodash’s <Code>debounce</Code>, so it only ran once the clicks or
          keystrokes stopped. Both only moved the freeze: once the slow render started, it ran to the end, and input
          waited behind it.
        </p>
        <p>
          <Code>startTransition</Code> makes that split part of React. The slow render can pause for urgent work, stale
          work is thrown away, and <Code>isPending</Code> replaces the hand-made loading flag. Outside a component, such
          as in a data library, import the standalone <Code>startTransition</Code> from <Code>react</Code>. It marks
          updates the same way but gives you no <Code>isPending</Code>.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="React pauses between components, not inside them">
        <p>
          A component’s render function always runs to the end, so one component that does all the slow work blocks
          the page inside a transition too. The changelog renders each row as its own component, which gives React a
          place to stop after every row. It’s also wrapped in <Code>memo</Code>: the urgent render that sets{" "}
          <Code>isPending</Code> re-renders the tabs, and without <Code>memo</Code> the old changelog would render
          again in that urgent pass.
        </p>
      </Callout>

      <Callout tone="note">
        <p>
          The slow rows do plain arithmetic, so how slow the changelog feels depends on your device. In development,
          Strict Mode renders every component twice, so the changelog takes about twice as long as it would in
          production.
        </p>
      </Callout>
    </Lesson>
  );
}
