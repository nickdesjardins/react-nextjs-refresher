import Link from "next/link";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { SegmentNesting } from "../_components/segment-nesting";
import { StatusProbe } from "../_demos/status-probe";
import { MISSING_SLUG, postHref } from "../_lib/posts-data";
import type { ProbeTarget } from "../_lib/status";

const page = getPage(architectureModule, "/architecture/routing");

// The fails-once post is left out on purpose: probing it would use up the armed failure.
const PROBE_TARGETS: ProbeTarget[] = [
  { label: "A post that renders", href: postHref("folders-become-urls") },
  { label: "A slug with no post", href: postHref(MISSING_SLUG) },
  { label: "An address no route matches", href: "/architecture/routing/no-such-page" },
];

// Then: Pages Router, one page per kind of failure for the whole app.
const THEN_APP_WIDE = `
  // pages/404.tsx: one not-found page for the whole app
  export default function Custom404() {
    return <h1>404 - Page Not Found</h1>;
  }

  // pages/_error.tsx: one page for every other error, server or browser
  function Error({ statusCode }) {
    return (
      <p>{statusCode ? \`An error \${statusCode} occurred on server\` : "An error occurred on client"}</p>
    );
  }

  Error.getInitialProps = ({ res, err }) => {
    const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
    return { statusCode };
  };

  export default Error;
`;

// Now: trimmed from ../posts/[slug]/loading.tsx, error.tsx and not-found.tsx.
const NOW_PER_SEGMENT = `
  // posts/[slug]/loading.tsx
  export default function Loading() {
    return (
      <p role="status">
        <Spinner />
        Loading the post
      </p>
    );
  }

  // posts/[slug]/error.tsx
  "use client";

  export default function PostError({ error, retry }: { error: unknown; retry: () => void }) {
    const message = error instanceof Error ? error.message : String(error);

    return (
      <>
        <div role="alert">
          <p>{message}</p>
        </div>
        <Button onClick={() => retry()}>Try again</Button>
      </>
    );
  }

  // posts/[slug]/not-found.tsx
  export default function PostNotFound() {
    return <h1>There is no post at this address</h1>;
  }
`;

/**
 * Lesson: loading.tsx, error.tsx and not-found.tsx are boundaries nested in a
 * fixed order, each catching one way a page can fail to appear right away,
 * plus what notFound() does to the HTTP status.
 */
export function LoadingAndErrorsLesson() {
  return (
    <Lesson {...lessonProps(page, "loading-and-errors")}>
      <Prose>
        <p>
          A route segment can have its own files for the moments between “requested” and “rendered”. Next.js nests a
          segment’s special files in a fixed order: <Code>layout</Code>, <Code>template</Code>, <Code>error</Code>,{" "}
          <Code>loading</Code>, <Code>not-found</Code>, then <Code>page</Code>. The middle three are boundaries for
          what’s nested inside them. A page that waits shows <Code>loading.tsx</Code>, a page that throws shows{" "}
          <Code>error.tsx</Code>, and a page that calls <Code>notFound()</Code> shows <Code>not-found.tsx</Code>.
          Whatever sits above the boundary stays on screen, the header and sidebar included.
        </p>
        <p>
          <Code>loading.tsx</Code> becomes the fallback of a <Code>{"<Suspense>"}</Code> boundary around the page and
          around <Code>not-found.tsx</Code>. Next.js prerenders that fallback into the static shell, so it has to
          render the same way every time: no clock, no random values, no request data. The shell goes out first, and
          the page streams into the fallback’s place when it’s ready. The slow post’s data takes two seconds, so you
          can watch the hand-off.
        </p>
        <p>
          <Code>error.tsx</Code> becomes a React error boundary, so it must be a Client Component, with{" "}
          <Code>{'"use client"'}</Code> at the top. It receives three props. <Code>error</Code> is the thrown value,
          typed <Code>unknown</Code>, so narrow it before you read <Code>message</Code>. <Code>retry()</Code> fetches
          the segment from the server again and re-renders it. <Code>reset()</Code> clears the error and re-renders
          without fetching, which for an error thrown on the server would usually throw again. The docs
          recommend <Code>retry()</Code>, and the post that fails uses it.
        </p>
        <p>
          In development, <Code>error.message</Code> is the original message, and the Next.js dev overlay lists the
          error as an issue even though <Code>error.tsx</Code> caught it. In production, an error from a Server
          Component reaches the browser with a generic message and a <Code>digest</Code>, a hash that matches the
          entry in the server log, so nothing sensitive leaks into the page.
        </p>
        <p>
          <Code>notFound()</Code> throws a special error that stops the page, and the closest{" "}
          <Code>not-found.tsx</Code> renders instead. Next.js also adds{" "}
          <Code>{'<meta name="robots" content="noindex">'}</Code>. The HTTP status depends on timing, because starting
          the response fixes it. With Cache Components a request starts by sending the prerendered shell with a 200,
          so a <Code>notFound()</Code> during the request leaves the status at 200 and the noindex tag keeps the page
          out of search results. You get a 404 only when <Code>notFound()</Code> runs before the response starts,
          which includes prerendering. An address that matches no route at all gets a 404 from the root{" "}
          <Code>not-found.tsx</Code>.
        </p>
        <p>
          That is why the slug with no post answers differently in development and in production. In development it
          returns 200 with noindex on every request. In this app’s production build only the first request does.
          After that visit, Next.js renders the address again in the background, with the slug known, and stores the
          result for later visitors. The post lookup is cached, so that render reaches <Code>notFound()</Code> before
          any response starts, and later requests get a 404. If an unknown slug must get a 404 on its first request
          too, check it in Proxy, before rendering starts.
        </p>
      </Prose>

      <Demo
        title="One segment, four outcomes"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/routing/posts/[slug]/loading.tsx",
          "app/(lessons)/architecture/routing/posts/[slug]/error.tsx",
          "app/(lessons)/architecture/routing/posts/[slug]/not-found.tsx",
          "app/(lessons)/architecture/routing/_components/segment-nesting.tsx",
        ]}
        instructions="Open the post in each layer, then come back with the browser’s Back button. With “Outline components” on in the header, each post page is outlined with the name of the file that rendered it."
      >
        <SegmentNesting />
      </Demo>

      <Demo
        title="What the status code says"
        kind="client"
        file={[
          "app/(lessons)/architecture/routing/_demos/status-probe.tsx",
          "app/(lessons)/architecture/routing/_lib/status.ts",
        ]}
        instructions="Press the button. Your browser requests each address and reports the status and robots tag it gets back. In a production build, the slug with no post returns 200 only to the first request the server sees for it, and 404 after that. On the hosted site, another visitor has usually made that first request already, so expect 404."
      >
        <StatusProbe targets={PROBE_TARGETS} />
      </Demo>

      <KeyPoints>
        <li>
          The slow post shows “Loading the post” for about two seconds, and the header and sidebar never go away.
        </li>
        <li>
          The post that fails shows <Code>error.tsx</Code> with the message thrown on the server. A production build
          shows a generic message instead, shortened to “Minified React error #441”, and a digest.{" "}
          <strong>Try again</strong> asks the server for a fresh render, which usually succeeds, so
          the post replaces the error without a page reload.
        </li>
        <li>
          The slug with no post renders <Code>not-found.tsx</Code> inside the same layouts. The probe reports 200 with
          noindex for it in development, and in production for the first request only; later production requests get
          404. The address that matches no route gets 404 with noindex in both.
        </li>
        <li>
          The error page is outlined as client code. The loading, not-found and post pages are outlined as server
          code.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="App-wide error pages then, boundaries per segment now"
        then={{ label: "pages/404.tsx and pages/_error.tsx (Pages Router)", code: THEN_APP_WIDE }}
        now={{
          label: "loading.tsx, error.tsx and not-found.tsx in one segment",
          code: NOW_PER_SEGMENT,
          note: "Trimmed from the post route’s special files.",
        }}
      >
        <p>
          The Pages Router had one <Code>404.tsx</Code> and one <Code>_error.tsx</Code> for the whole app, and a
          custom <Code>_error</Code> ran only in production. Loading wasn’t a file at all: a page with{" "}
          <Code>getServerSideProps</Code> held the navigation until its data arrived, and showing progress meant
          listening to router events yourself.
        </p>
        <p>
          Now every segment can have its own three files. A failure replaces only its segment, inside layouts that
          keep working, and <Code>retry()</Code> renders it again in place. The loading state is a Suspense boundary
          that Next.js prerenders into the shell, so it can appear the moment you navigate. The root{" "}
          <Code>not-found.tsx</Code> takes over from <Code>pages/404</Code> and also answers addresses that match no
          route.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="Throw only at request time">
        <p>
          A page that throws while <Code>next build</Code> prerenders it fails the build. The failing post isn’t in{" "}
          <Code>generateStaticParams</Code>, but it doesn’t rely on that: <Code>getPost()</Code> calls{" "}
          <Code>await io()</Code> before it can throw. <Code>io()</Code> suspends during prerendering and resolves at
          once during a request, so the throw can only happen at request time. The slow post uses the same guard to
          keep its two-second wait out of prerendering.
        </p>
      </Callout>

      <Callout tone="note" title="What error.tsx can’t catch">
        <p>
          <Code>error.tsx</Code> wraps its segment’s page, loading and not-found files and the segments nested below
          them. It doesn’t wrap the <Code>layout.tsx</Code> or <Code>template.tsx</Code> in its own folder: an error
          there goes to the parent segment’s <Code>error.tsx</Code>, and an error in the root layout goes to{" "}
          <Code>app/global-error.tsx</Code>, which replaces the whole document. For a boundary smaller than a
          segment, such as one widget, <Code>catchError</Code> from <Code>next/error</Code> builds one inside a Client
          Component. The <Link href="/server-components#errors">errors lesson in the Server Components module</Link> uses
          it.
        </p>
      </Callout>
    </Lesson>
  );
}
