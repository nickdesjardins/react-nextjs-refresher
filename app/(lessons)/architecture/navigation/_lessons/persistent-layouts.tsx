import Link from "next/link";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { ActivityProbe } from "../_demos/activity-probe";
import { PendingHint } from "../_demos/pending-hint";
import { PLAYGROUND_TABS, tabHref } from "../_lib/playground";

const page = getPage(architectureModule, "/architecture/navigation");

// Then: a persistent layout in the Pages Router, wired by hand through _app.
const THEN_GET_LAYOUT = `
  // pages/inbox.tsx
  export default function Inbox() {
    return <MessageList />;
  }

  Inbox.getLayout = function getLayout(page: ReactElement) {
    return <PlaygroundLayout>{page}</PlaygroundLayout>;
  };

  // pages/_app.tsx: the same layout element on every page keeps its state
  export default function MyApp({ Component, pageProps }: AppPropsWithLayout) {
    const getLayout = Component.getLayout ?? ((page) => page);
    return getLayout(<Component {...pageProps} />);
  }
`;

// Now: trimmed from ../playground/layout.tsx.
const NOW_LAYOUT = `
  // app/(lessons)/architecture/navigation/playground/layout.tsx
  export default function PlaygroundLayout({ children }: { children: ReactNode }) {
    return (
      <PlaygroundLogProvider>
        <Suspense fallback={<TabNavFallback />}>
          <TabNav />
        </Suspense>
        <section aria-label="Layout panel">
          <LayoutState />
          <RefreshButton />
        </section>
        <section aria-label="Page panel">{children}</section>
        <PlaygroundEventLog />
      </PlaygroundLogProvider>
    );
  }
`;

const linkClass =
  "inline-flex items-center gap-2 rounded-md border border-rule-strong bg-paper px-3 py-1.5 text-sm font-semibold text-ink underline-offset-4 hover:underline";

/**
 * Lesson: layouts stay mounted across their pages, and with Cache
 * Components the pages you leave are hidden with <Activity>, keeping their
 * state while their effects are cleaned up.
 */
export function PersistentLayoutsLesson() {
  return (
    <Lesson {...lessonProps(page, "persistent-layouts")}>
      <Prose>
        <p>
          A layout wraps every page below it, and it stays mounted while you move between those pages. Going from
          one page to a sibling renders only what sits below the shared layout: the layout isn’t rendered again on
          the server or remounted in the browser, so the Client Components inside it keep their state. It’s also
          why a layout can’t read <Code>searchParams</Code> or the current pathname. It doesn’t re-render when they
          change.
        </p>
        <p>
          With Cache Components, the page you leave isn’t unmounted either. Next hides it with React’s{" "}
          <Code>{"<Activity>"}</Code>: its DOM stays in the document with <Code>display: none</Code>, and React keeps
          its state. Come back and the page is as you left it: counters, typed text, open{" "}
          <Code>{"<details>"}</Code> elements, scroll position. The guide on preserving UI state says Next keeps up to
          3 routes this way. Older ones are evicted and render fresh the next time.
        </p>
        <p>
          Effects are the exception. Hiding a page runs its effect cleanups, as unmounting would, and showing it
          again runs the effects again. Timers, subscriptions and media pause while the page is hidden, as long as
          their effects clean up after themselves. State that should reset when the user leaves, like an open menu,
          is reset in a <Code>useLayoutEffect</Code> cleanup.
        </p>
      </Prose>

      <Demo
        title="This page is hidden, not unmounted"
        kind="client"
        file={[
          "app/(lessons)/architecture/navigation/_demos/activity-probe.tsx",
          "app/(lessons)/architecture/navigation/playground/layout.tsx",
          "app/(lessons)/architecture/navigation/_demos/tab-counter.tsx",
          "app/(lessons)/architecture/navigation/_demos/layout-state.tsx",
        ]}
        instructions="Add a few clicks, open a playground tab, wait ten seconds, and come back with the playground’s back link. In the playground, add to the layout counter and to each tab’s counter, then switch tabs."
      >
        <div className="grid gap-5">
          <ActivityProbe />
          <div className="grid gap-2">
            <p className="text-sm font-semibold text-ink">Open a playground tab</p>
            <ul className="flex flex-wrap gap-2">
              {PLAYGROUND_TABS.map((tab) => (
                <li key={tab.id}>
                  <Link href={tabHref(tab.id)} className={linkClass}>
                    {tab.label}
                    <PendingHint />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Demo>

      <KeyPoints>
        <li>The click count is where you left it: this page stayed mounted while hidden.</li>
        <li>
          The seconds counter paused while you were away. Hiding the page ran the cleanup, which cleared the
          interval, and showing it ran the setup again.
        </li>
        <li>The log has a cleanup line from when you left and a setup line from when you came back.</li>
        <li>
          In the playground, the layout counter and the note survive every tab switch. A tab’s counter, the drafts
          text and the open archive list survive a round trip as long as you return within the last few pages, and
          the event log shows each tab’s effect cleaned up as you leave and set up as you return.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="getLayout then, nested layout files now"
        then={{ label: "Per-page layouts through _app.tsx (Pages Router)", code: THEN_GET_LAYOUT }}
        now={{ label: "playground/layout.tsx wraps every page in its folder", code: NOW_LAYOUT, note: "Trimmed from the playground." }}
      >
        <p>
          <Code>getLayout</Code> kept a layout alive by having <Code>_app</Code> return the same component tree for
          every page that used it, so React could reconcile it instead of remounting it. The page itself still
          unmounted whenever you moved to another page. To keep page state, you hoisted it into the layout or into
          a store.
        </p>
        <p>
          In the App Router, nesting comes from the folders: a <Code>layout.tsx</Code> wraps every page below it,
          and layouts nest without any wiring in <Code>_app</Code>. Cache Components go one step further and keep
          recently visited pages alive too, so the hoisting is no longer needed for a quick round trip.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          Hidden pages are still in the DOM. A hard-coded <Code>id</Code> can collide with the same id on a hidden
          page, so generate ids with <Code>useId()</Code>, and make end-to-end tests query by role or filter to
          visible elements.
        </p>
      </Callout>

      <Callout tone="tip">
        <p>
          When something should not survive a round trip, such as an open dropdown or a dialog, close it in a{" "}
          <Code>useLayoutEffect</Code> cleanup. The cleanup runs as Activity hides the page, so the user comes back
          to a closed menu.
        </p>
      </Callout>
    </Lesson>
  );
}
