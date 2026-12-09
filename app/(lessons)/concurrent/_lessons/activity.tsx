import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { concurrentModule, getPage, lessonProps } from "@/lib/modules";
import { ActivityTabs } from "../_demos/activity-tabs";

const page = getPage(concurrentModule, "/concurrent");

// Then: pick one trade-off, lost state or effects that never stop.
const THEN_HIDE = `
  // Unmount the hidden tab: its state is lost.
  {tab === "compose" ? <Compose /> : <Inbox />}

  // Or keep both and hide one: its effects keep running.
  <div hidden={tab !== "compose"}>
    <Compose />
  </div>
  <div hidden={tab !== "inbox"}>
    <Inbox />
  </div>
`;

// Now: trimmed from ../_demos/activity-tabs.tsx (TabArea and Inbox).
const NOW_ACTIVITY = `
  <Activity mode={tab === "compose" ? "visible" : "hidden"}>{compose}</Activity>
  <Activity mode={tab === "inbox" ? "visible" : "hidden"}>{inbox}</Activity>

  // In Inbox: Activity runs this cleanup when the tab is hidden,
  // and the setup again when it's shown.
  useEffect(() => {
    events.log("Inbox: started checking for mail", "mount");
    const timer = window.setInterval(() => setChecks((count) => count + 1), POLL_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
      events.log("Inbox: stopped checking for mail", "cleanup");
    };
  }, [events]);
`;

/**
 * Lesson: hide UI with <Activity> to keep its state and DOM while React
 * cleans up its effects, instead of unmounting it or hiding it with CSS.
 */
export function ActivityLesson() {
  return (
    <Lesson {...lessonProps(page, "activity")}>
      <Prose>
        <p>
          Tabs usually render only the active panel, as in{" "}
          <Code>{'{tab === "compose" ? <Compose /> : <Inbox />}'}</Code>. Switching unmounts the other panel and its
          state goes with it, so a half-written draft disappears. Keeping both panels mounted and hiding one with CSS
          keeps the state, but the hidden panel’s effects keep running: timers tick and connections stay open for
          something nobody can see.
        </p>
        <p>
          <Code>{'<Activity mode="hidden">'}</Code> gives you the good half of each. React hides the content with{" "}
          <Code>display: none</Code> and keeps its state and DOM, and it runs the content’s effect cleanups as if it
          had unmounted. When the mode goes back to <Code>{'"visible"'}</Code>, React runs the effects again, with the
          state intact. Content that starts hidden still renders, at a lower priority than what’s on screen, but its
          effects wait until it’s first shown. <Code>Activity</Code> arrived in React 19.2.
        </p>
        <p>
          Next.js uses the same component when you navigate. With Cache Components on, a page you leave is hidden in
          an Activity boundary instead of being unmounted, and up to three recent routes keep their state.{" "}
          <a href="/architecture/navigation#persistent-layouts">Layouts persist, and hidden pages keep their state</a>{" "}
          shows it across routes.
        </p>
      </Prose>

      <Demo
        title="Two tabs, three ways to hide one"
        kind="client"
        file="app/(lessons)/concurrent/_demos/activity-tabs.tsx"
        instructions="Write a draft, switch to Inbox and back, and read the effect timeline. Then do the same with each of the other two approaches."
      >
        <ActivityTabs />
      </Demo>

      <KeyPoints>
        <li>
          Conditional rendering unmounts the hidden panel. The draft is lost, and Inbox counts from zero each time
          you open it.
        </li>
        <li>
          CSS hidden keeps the draft, but Inbox starts checking for mail as soon as you pick that approach, before
          you open the tab, and keeps checking while you can’t see it.
        </li>
        <li>
          Activity keeps the draft, and Inbox only checks while it’s visible. The timeline shows each panel’s effect
          cleaned up on hide and set up again on show.
        </li>
        <li>
          Inbox starts hidden, yet Activity has already rendered it in the background, so it’s ready the first time
          you open it.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Unmount or hide with CSS then, Activity now"
        then={{ label: "lose the state, or keep the effects running", code: THEN_HIDE }}
        now={{
          label: "keep the state, pause the effects",
          code: NOW_ACTIVITY,
          note: "Trimmed from the demo above, with “Activity” chosen.",
        }}
      >
        <p>
          You used to pick a trade-off. Unmount the hidden panel and lose its state, lift that state up so it survives,
          or hide the panel with CSS and pause its timers and subscriptions by hand. In the demo, “Conditional
          rendering” is the first of these, and “CSS hidden” is the last without the manual pausing.
        </p>
        <p>
          <Code>Activity</Code> removes the trade-off: state and DOM stay, effects stop, and both come back together.
          Components that already clean up their effects usually work inside it unchanged.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="Hidden doesn’t mean stopped">
        <p>
          Activity cleans up effects, but anything the browser does on its own keeps going: a hidden{" "}
          <Code>{"<video>"}</Code> keeps playing. Pause it in a <Code>useLayoutEffect</Code> cleanup, which runs when
          the content is hidden. Use the same kind of cleanup for state that should reset on hide, such as an open
          dropdown.
        </p>
      </Callout>

      <Callout tone="tip" title="Generate ids with useId">
        <p>
          Hidden content stays in the DOM, so two copies of a component can be in the page at once, for example across
          routes that Next.js keeps hidden. Hard-coded ids then clash. Generate ids for labels,{" "}
          <Code>aria-describedby</Code> and <Code>form</Code> attributes with <Code>useId</Code>, as the demo’s draft
          field does.
        </p>
      </Callout>
    </Lesson>
  );
}
