import Link from "next/link";
import { Suspense } from "react";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { RouterHooksReadout, RouterHooksReadoutFallback } from "../_demos/router-hooks-readout";
import { PLAYGROUND_HREF, messageHref, tabHref } from "../_lib/playground";

const page = getPage(architectureModule, "/architecture/navigation");

// Then: the Pages Router's single useRouter() held the whole URL and the events.
const THEN_NEXT_ROUTER = `
  // pages/messages/[id].tsx (Pages Router)
  import { useRouter } from "next/router";
  import { useEffect, useState } from "react";

  export default function Message() {
    const router = useRouter();
    // On /messages/2?ref=mail:
    //   router.pathname  "/messages/[id]"
    //   router.asPath    "/messages/2?ref=mail"
    //   router.query     { id: "2", ref: "mail" }  (segments and query mixed)
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      const start = () => setLoading(true);
      const done = () => setLoading(false);
      router.events.on("routeChangeStart", start);
      router.events.on("routeChangeComplete", done);
      return () => {
        router.events.off("routeChangeStart", start);
        router.events.off("routeChangeComplete", done);
      };
    }, [router.events]);
    // ...
  }
`;

// Now: trimmed from ../_demos/router-hooks-readout.tsx and ../playground/layout.tsx.
const NOW_HOOKS = `
  "use client";
  import { useParams, usePathname, useSearchParams, useSelectedLayoutSegments } from "next/navigation";

  export function RouterHooksReadout() {
    const pathname = usePathname();               // "/architecture/navigation/playground/messages/2"
    const searchParams = useSearchParams();       // read-only; toString() gives "ref=readout"
    const params = useParams();                   // { id: "2" }
    const segments = useSelectedLayoutSegments(); // ["messages", "2"] from the playground layout
    // ...
  }

  // playground/layout.tsx: the caller provides the boundary
  <Suspense fallback={<RouterHooksReadoutFallback />}>
    <RouterHooksReadout />
  </Suspense>
`;

const linkClass = "text-ink underline underline-offset-4";

/**
 * Lesson: next/navigation splits the URL into small hooks, what each one
 * returns, where the segment hooks look, and when they need <Suspense>.
 */
export function RouterHooksLesson() {
  return (
    <Lesson {...lessonProps(page, "router-hooks")}>
      <Prose>
        <p>
          In the App Router the URL comes in pieces, one hook per piece, all from <Code>next/navigation</Code>.{" "}
          <Code>usePathname()</Code> returns the path without the query string. <Code>useSearchParams()</Code> returns
          the query as a read-only <Code>URLSearchParams</Code>. <Code>useParams()</Code> returns the values of the
          dynamic segments, or an empty object when the route has none. <Code>useSelectedLayoutSegment()</Code> and{" "}
          <Code>useSelectedLayoutSegments()</Code> return the active segments below the layout that calls them. These
          are Client Component hooks. Server Components get part of the same information as props: pages receive{" "}
          <Code>params</Code> and <Code>searchParams</Code>, and layouts receive <Code>params</Code>.
        </p>
        <p>
          The segment hooks answer relative to a layout. Called from a Client Component that a layout renders,{" "}
          <Code>useSelectedLayoutSegment()</Code> returns the segment one level below that layout, which is exactly
          what a tab bar needs to mark the active tab. The playground’s tabs work this way.
        </p>
        <p>
          Under Cache Components, the hooks that read request-time data need a <Code>{"<Suspense>"}</Code> boundary
          above them. <Code>useSearchParams()</Code> needs one on every prerendered route, or the build fails. The
          other hooks only need one when a dynamic segment isn’t covered by{" "}
          <Code>generateStaticParams</Code>, because its value isn’t known while the shell is prerendered. This
          module wraps all of them: the playground layout sits above the dynamic <Code>messages/[id]</Code> route,
          and a tab bar in a layout suspends for any id that wasn’t prerendered.
        </p>
        <p>
          There are no router events. To act after a navigation, run an effect that depends on{" "}
          <Code>usePathname()</Code> and <Code>useSearchParams()</Code>: it runs again whenever the URL changes. For
          a pending indicator, use <Code>useLinkStatus()</Code>. To run code before a link navigates, or cancel it,
          use the link’s <Code>onNavigate</Code> prop.
        </p>
      </Prose>

      <Demo
        title="The URL hooks, read live"
        kind="client"
        file={[
          "app/(lessons)/architecture/navigation/_demos/router-hooks-readout.tsx",
          "app/(lessons)/architecture/navigation/_demos/tab-nav.tsx",
          "app/(lessons)/architecture/navigation/playground/layout.tsx",
        ]}
        instructions="Press “Add ?ref=readout to the URL” and watch which rows change. Then open the playground, where the same readout sits in the layout, and switch tabs or open a message."
      >
        <div className="grid gap-4">
          <Suspense fallback={<RouterHooksReadoutFallback />}>
            <RouterHooksReadout />
          </Suspense>
          <p className="text-sm text-ink-2">
            The same component in the playground layout:{" "}
            <Link className={linkClass} href={PLAYGROUND_HREF}>
              overview
            </Link>
            ,{" "}
            <Link className={linkClass} href={tabHref("inbox")}>
              inbox
            </Link>
            ,{" "}
            <Link className={linkClass} href={messageHref("2")}>
              message 2
            </Link>
            .
          </p>
        </div>
      </Demo>

      <KeyPoints>
        <li>
          Adding <Code>?ref=readout</Code> changes the <Code>useSearchParams()</Code> row and leaves{" "}
          <Code>usePathname()</Code> alone: the pathname never includes the query.
        </li>
        <li>
          On this page the segment hooks return <Code>null</Code> and <Code>[]</Code>: the readout is rendered by the
          page itself, and a page is the last segment, with nothing below it.
        </li>
        <li>
          In the playground, the inbox gives <Code>{'"inbox"'}</Code> and <Code>{'["inbox"]'}</Code>. Message 2 gives{" "}
          <Code>{'{"id":"2"}'}</Code> from <Code>useParams()</Code> and <Code>{'["messages","2"]'}</Code> from{" "}
          <Code>useSelectedLayoutSegments()</Code>.
        </li>
        <li>
          Typing in the <a href="#search-params-state">next lesson’s filter</a> changes the{" "}
          <Code>useSearchParams()</Code> row here too: both demos read the same URL.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="One router object then, one hook per piece of the URL now"
        then={{ label: "next/router in the Pages Router", code: THEN_NEXT_ROUTER }}
        now={{ label: "next/navigation hooks in a Client Component", code: NOW_HOOKS, note: "Trimmed from the demo above." }}
      >
        <p>
          <Code>next/router</Code> doesn’t work in the App Router. <Code>router.pathname</Code> became{" "}
          <Code>usePathname()</Code>, which returns the real path instead of the file pattern.{" "}
          <Code>router.query</Code>, which mixed segment values and query keys in one object, was split in two:{" "}
          <Code>useSearchParams()</Code> for the query string and <Code>useParams()</Code> for the dynamic segments.
        </p>
        <p>
          <Code>router.events</Code> has no single replacement. An effect on the URL hooks runs after each
          navigation, <Code>useLinkStatus()</Code> covers “a navigation is in progress”, and <Code>onNavigate</Code>{" "}
          runs before a link’s client navigation and can cancel it with <Code>preventDefault()</Code>. Try the
          switch under the playground’s tabs to see it cancel one.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          <Code>useSearchParams()</Code> is read-only. To change the query, copy it with{" "}
          <Code>new URLSearchParams(searchParams.toString())</Code>, change the copy, and navigate with{" "}
          <Code>router.push</Code> or <Code>router.replace</Code>. That’s what the button under the readout does.
        </p>
      </Callout>

      <Callout tone="tip">
        <p>
          When only an event handler needs the URL, read <Code>window.location</Code> in the handler instead of
          calling these hooks. The hooks re-render the component when the URL changes, and{" "}
          <Code>useSearchParams()</Code> needs a <Code>{"<Suspense>"}</Code> boundary on prerendered routes; a
          handler reads the current value when it runs. The filter in the next lesson does this.
        </p>
      </Callout>
    </Lesson>
  );
}
