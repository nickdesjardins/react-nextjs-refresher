import { Suspense } from "react";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { ServerTime, ServerTimeFallback } from "../_components/server-time";
import { OpenMessageForm } from "../_demos/open-message-form";
import { RouterLab, RouterLabFallback } from "../_demos/router-lab";

const page = getPage(architectureModule, "/architecture/navigation");

const SERVER_TIME_LABEL = "This page’s Server Components rendered at";

// Then: the Pages Router's router, with url/as/options and global router events.
const THEN_PAGES_ROUTER = `
  // pages/steps.tsx (Pages Router)
  import Router, { useRouter } from "next/router";
  import { useEffect } from "react";

  export default function Steps() {
    const router = useRouter();
    const step = Number(router.query.step ?? 0);

    function next() {
      // url, as, options. shallow: skip getServerSideProps for this change.
      router.push(\`/steps?step=\${step + 1}\`, undefined, { shallow: true });
    }

    useEffect(() => {
      Router.events.on("routeChangeComplete", trackPageview);
      return () => Router.events.off("routeChangeComplete", trackPageview);
    }, []);

    return <button onClick={next}>Next step</button>;
  }
`;

// Now: trimmed from ../_demos/router-lab.tsx and ../_lib/actions.ts.
const NOW_USE_ROUTER = `
  "use client";
  import { useRouter, useSearchParams } from "next/navigation";

  export function RouterLab() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const step = parseStep(searchParams.get("step"));
    const [isPending, setIsPending] = useOptimistic(false);

    function push() {
      startTransition(() => {
        setIsPending(true);
        router.push(nextHref(), { scroll: false });
      });
    }
    // router.replace, router.back(), router.forward(), router.refresh() ...
  }

  // actions.ts ("use server"): redirect() throws, so it goes last, outside any try
  export async function openMessage(_previous: OpenMessageState, formData: FormData) {
    const parsed = parseMessageId(formData.get("id"));
    if (!parsed.ok) return { error: parsed.error, value: parsed.value };
    redirect(messageHref(parsed.id));
  }
`;

/**
 * Lesson: useRouter() for navigation from code, refresh() for a fresh
 * server render that keeps client state, and redirect() on the server.
 */
export function ImperativeNavigationLesson() {
  return (
    <Lesson {...lessonProps(page, "imperative-navigation")}>
      <Prose>
        <p>
          Reach for <Code>{"<Link>"}</Code> whenever clicking something should take the user somewhere: it’s a real
          link that works with the keyboard, new tabs and crawlers, and it prefetches. When navigation has to start
          from code, after a calculation or at the end of some other event, <Code>useRouter()</Code> from{" "}
          <Code>next/navigation</Code> gives a Client Component the router.
        </p>
        <p>
          <Code>push(href)</Code> adds a history entry and <Code>replace(href)</Code> overwrites the current one.
          Both accept <Code>{"{ scroll: false }"}</Code> and both run as transitions, so the current page stays
          interactive while the next one renders. <Code>back()</Code> and <Code>forward()</Code> move through the
          browser history. <Code>refresh()</Code> asks the server to render the current route again and merges the
          result without losing client state, such as <Code>useState</Code> values or the scroll position.{" "}
          <Code>prefetch(href)</Code> loads what a default <Code>{"<Link>"}</Code> would, in production builds only.
        </p>
      </Prose>

      <Demo
        title="Every useRouter method on one panel"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/navigation/_demos/router-lab.tsx",
          "app/(lessons)/architecture/navigation/_components/server-time.tsx",
        ]}
        instructions="Add a few to the client counter, then try each button and read the log. Push twice and go back, then replace twice and go back."
      >
        <Suspense fallback={<RouterLabFallback />}>
          <RouterLab
            serverTime={
              <Suspense fallback={<ServerTimeFallback label={SERVER_TIME_LABEL} />}>
                <ServerTime label={SERVER_TIME_LABEL} />
              </Suspense>
            }
          />
        </Suspense>
      </Demo>

      <KeyPoints>
        <li>
          Push, replace and refresh each print a new server time, and the client counter keeps its value through
          all of them: the page re-renders on the server but isn’t remounted.
        </li>
        <li>After two pushes, Back returns one step at a time. Replaced steps are skipped, because replace overwrote them.</li>
        <li>Refresh changes the server time but not the step: same URL, new server render.</li>
        <li>In development, the prefetch button logs a warning and requests nothing.</li>
      </KeyPoints>

      <Prose>
        <p>
          On the server, <Code>redirect(path)</Code> sends the user elsewhere from a Server Component, a Server
          Action or a Route Handler. In a Server Action it pushes a new history entry by default; everywhere else it
          replaces the current one. When JavaScript is running, a redirect from a Server Action becomes a client
          navigation. <Code>redirect()</Code> works by throwing a special error, so call it outside any{" "}
          <Code>try</Code> block, and use <Code>router.push()</Code> in event handlers, where it can’t be called.
        </p>
      </Prose>

      <Demo
        title="redirect() from a Server Action"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/navigation/_demos/open-message-form.tsx",
          "app/(lessons)/architecture/navigation/_lib/actions.ts",
          "app/(lessons)/architecture/navigation/_lib/open-message-types.ts",
        ]}
        instructions="Submit 7 and read the error. Then submit 2 and use the browser’s Back button on the message page."
      >
        <OpenMessageForm />
      </Demo>

      <KeyPoints title="What to notice in the form">
        <li>An unknown number comes back from the action as an error under the field, with what you typed kept.</li>
        <li>
          A known number never comes back: the action redirects, and the router navigates to the message page while
          the button says “Opening…”.
        </li>
        <li>Back on the message page returns here, because the redirect pushed a history entry.</li>
      </KeyPoints>

      <ThenVsNow
        title="next/router then, next/navigation now"
        then={{ label: "Router.push(url, as, { shallow }) and router events", code: THEN_PAGES_ROUTER }}
        now={{ label: "useRouter in a Client Component, redirect in an action", code: NOW_USE_ROUTER, note: "Trimmed from the demos above." }}
      >
        <p>
          The App Router’s <Code>useRouter()</Code> has no <Code>pathname</Code>, <Code>query</Code> or{" "}
          <Code>events</Code>, and <Code>push</Code> takes one URL instead of <Code>url</Code> plus <Code>as</Code>.
          There’s no <Code>shallow</Code> option either. A navigation that changes only the search params
          re-renders the page’s Server Components and keeps client state, as the counter shows. When only client
          code cares about a URL change, <Code>window.history.pushState</Code> and <Code>replaceState</Code> update
          it without reloading the page, and Next keeps <Code>usePathname()</Code> and{" "}
          <Code>useSearchParams()</Code> in sync with them.
        </p>
        <p>
          For <Code>routeChangeComplete</Code>, put an effect on <Code>usePathname()</Code> and{" "}
          <Code>useSearchParams()</Code> in a layout. For loading UI, use <Code>useLinkStatus()</Code>, or a pending
          flag set inside the transition that navigates, as the lab does. Redirects that used to live in{" "}
          <Code>getServerSideProps</Code> return values become <Code>redirect()</Code> calls in Server Components and
          Server Actions.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          Never pass an unchecked URL to <Code>router.push</Code> or <Code>router.replace</Code>. The router throws
          on a <Code>javascript:</Code> URL instead of running it, but it follows any other URL, and an external one
          takes the user to another site: an open redirect. Before navigating to a URL from the query string or a
          form, check that <Code>new URL(url, location.origin).origin</Code> equals <Code>location.origin</Code>.
        </p>
      </Callout>
    </Lesson>
  );
}
