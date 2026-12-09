import { Suspense } from "react";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { DocumentLinks, PrefetchLinks } from "../_components/link-demos";
import { SessionPanel, VisitRecorder } from "../_demos/session-panel";

const page = getPage(architectureModule, "/architecture/navigation");

// Then: before Next.js 13, <Link> rendered nothing itself and needed an <a> child.
const THEN_LINK_WITH_ANCHOR = `
  // Next.js 12 and earlier
  import Link from "next/link";

  export function Nav() {
    return (
      <nav>
        <Link href="/about">
          <a className="nav-link">About</a>
        </Link>

        {/* A custom component as the child needed passHref */}
        <Link href="/blog" passHref>
          <StyledAnchor>Blog</StyledAnchor>
        </Link>
      </nav>
    );
  }
`;

// Now: trimmed from ../_components/link-demos.tsx and ../_demos/pending-hint.tsx.
const NOW_LINK = `
  import Link, { useLinkStatus } from "next/link";

  export function DocumentLinks() {
    return (
      <Link href={PLAYGROUND_HREF} className={linkClass}>
        Open the playground with Link
        <PendingHint />
      </Link>
    );
  }

  // pending-hint.tsx ("use client"): must render inside a <Link>
  export function PendingHint() {
    const { pending } = useLinkStatus();
    return (
      <span aria-hidden={!pending} className={pending ? "opacity-100 delay-100" : "opacity-0"}>
        <Spinner label={pending ? "Loading" : undefined} />
      </span>
    );
  }
`;

/**
 * Lesson: <Link> navigates on the client without loading a new document,
 * prefetches the route's App Shell in production, and reports pending
 * state through useLinkStatus().
 */
export function LinkAndPrefetchingLesson() {
  return (
    <Lesson {...lessonProps(page, "link-and-prefetching")}>
      <Prose>
        <p>
          <Code>{"<Link>"}</Code> from <Code>next/link</Code> renders a real <Code>{"<a>"}</Code>, so the keyboard,
          middle-click and “Open in new tab” work as usual. A plain click is different: Next stops the browser from
          loading a new document, fetches what the new route needs from the server, and swaps in only the segments
          that changed. The JavaScript already running keeps running, and layouts the two routes share are not
          rendered again. A plain <Code>{"<a>"}</Code> makes the browser throw the page away and start over.
        </p>
        <p>
          Links also <strong>prefetch</strong>. This app turns on Partial Prefetching (<Code>partialPrefetching</Code>,
          which requires <Code>cacheComponents</Code>). With it, a default <Code>{"<Link>"}</Code> prefetches the
          route’s <strong>App Shell</strong> when the link enters the viewport: the static parts of the route plus
          cached content. There is one shell per route, cached in the browser and shared by every link to that
          route, so the cost grows with the number of routes, not links. Content that depends on{" "}
          <Code>params</Code> or <Code>searchParams</Code>, which the docs call URL data, isn’t in the shell, so by
          default it resolves after the click. <Code>{"prefetch={true}"}</Code> adds a per-link prefetch of that
          URL data, at the cost of roughly one server request per visible link. <Code>{"prefetch={false}"}</Code>{" "}
          turns prefetching off, both in view and on hover.
        </p>
        <p>
          Prefetching only happens in production: <Code>next dev</Code> never prefetches, so on a dev server every
          navigation waits for the server after the click, and a page’s first visit also waits for it to compile.
          That wait is what <Code>useLinkStatus()</Code> is for. Rendered inside a <Code>{"<Link>"}</Code>, it
          returns <Code>{"{ pending }"}</Code> for that link, and it skips the pending state when the route was
          already prefetched.
        </p>
        <p>
          Two more props change what happens after the click. <Code>replace</Code> overwrites the current history
          entry instead of adding one. <Code>{"scroll={false}"}</Code> turns off Next’s scroll handling: by default
          the scroll position stays put if the new page is visible, and otherwise Next scrolls to the top of the new
          page. The <a href="#imperative-navigation">useRouter lesson</a> uses both from code.
        </p>
      </Prose>

      <Demo
        title="A link keeps the document, an a element replaces it"
        kind="client"
        file={[
          "app/(lessons)/architecture/navigation/_demos/session-panel.tsx",
          "app/(lessons)/architecture/navigation/_lib/session-store.ts",
          "app/(lessons)/architecture/navigation/_components/link-demos.tsx",
        ]}
        instructions="Note the load time, open the playground with the first link, and come back with its “Back to the lesson on links and prefetching” link. Then do the same with the second link and compare."
      >
        <Suspense fallback={null}>
          <VisitRecorder />
        </Suspense>
        <div className="grid gap-5">
          <SessionPanel />
          <DocumentLinks />
        </div>
      </Demo>

      <Demo
        title="Three prefetch settings on links to one route"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/navigation/_components/link-demos.tsx",
          "app/(lessons)/architecture/navigation/playground/messages/[id]/page.tsx",
        ]}
        instructions={
          <>
            In development the three links behave the same, because <Code>next dev</Code> never prefetches. To see
            the difference, run <Code>npm run build</Code> and <Code>npm start</Code>, open the Network panel, and
            scroll this table into view.
          </>
        }
      >
        <PrefetchLinks />
      </Demo>

      <KeyPoints>
        <li>
          After the round trip through <Code>{"<Link>"}</Code>, the load time is the same and the page list keeps
          growing: the document and its JavaScript modules stayed alive.
        </li>
        <li>
          The plain <Code>{"<a>"}</Code> shows a new load time in the playground and a page list that starts over:
          the browser loaded a new document and ran every module again.
        </li>
        <li>
          In development, the first visit to a page can take a moment while it compiles. The spinner inside the
          link during that wait is <Code>useLinkStatus()</Code> reporting <Code>pending</Code>. Once pages are
          compiled the wait is often too short to see, but the playground’s tabs write every change of{" "}
          <Code>pending</Code> to its event log.
        </li>
        <li>In development, the three message links load the same way: nothing is prefetched.</li>
      </KeyPoints>

      <ThenVsNow
        title="A link with an a child then, a link that is the a now"
        then={{ label: "Next.js 12: <Link> wraps your <a>", code: THEN_LINK_WITH_ANCHOR }}
        now={{
          label: "<Link> renders the <a>, plus a pending hint",
          code: NOW_LINK,
          note: "Trimmed from the demo above.",
        }}
      >
        <p>
          Before Next 13, <Code>{"<Link>"}</Code> rendered nothing of its own: it attached its click handler to its
          only child, so you wrote the <Code>{"<a>"}</Code> yourself and used <Code>passHref</Code> to hand the{" "}
          <Code>href</Code> to a custom component. Since Next 13 the link renders the <Code>{"<a>"}</Code>, and props
          such as <Code>className</Code> go straight to it. In development, an <Code>{"<a>"}</Code> child throws
          “Invalid {"<Link>"} with {"<a>"} child”. The <Code>new-link</Code> codemod rewrites old links, and{" "}
          <Code>passHref</Code> and <Code>legacyBehavior</Code> are deprecated.
        </p>
        <p>
          Prefetching changed as well. Before Partial Prefetching, every visible link made its own prefetch. Now
          links to the same route share one App Shell, and loading a link’s own URL data ahead of the click is
          opt-in, with <Code>{"prefetch={true}"}</Code>.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          Don’t point a <Code>{"<Link>"}</Code> at a Route Handler or a download, such as a file under{" "}
          <Code>/api</Code>. Those aren’t pages the router can render: use a plain <Code>{"<a>"}</Code>.
        </p>
      </Callout>

      <Callout tone="tip">
        <p>
          To see in development what a prefetch would give you, open the Next.js DevTools, choose Navigation
          Inspector and turn on “Pause on navigations”. The next link click freezes on the prefetched destination,
          so you can check which parts are in the App Shell and which wait behind a fallback.
        </p>
      </Callout>
    </Lesson>
  );
}
