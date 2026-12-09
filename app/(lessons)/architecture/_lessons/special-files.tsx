import type { ReactNode } from "react";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { SegmentBuilder } from "../_demos/segment-builder";

const page = getPage(architectureModule, "/architecture");

/**
 * The reserved file names, from node_modules/next/dist/docs/app/getting-started/
 * project-structure.md ("Routing Files") and the file-conventions reference.
 */
const SPECIAL_FILES: { file: string; does: ReactNode }[] = [
  {
    file: "page.tsx",
    does: "The UI unique to this URL. Its presence makes the segment public.",
  },
  {
    file: "layout.tsx",
    does: (
      <>
        UI shared by this segment and everything below it. It stays mounted while you move between those pages. The
        root layout, <Code>app/layout.tsx</Code>, must render <Code>{"<html>"}</Code> and <Code>{"<body>"}</Code>.
      </>
    ),
  },
  {
    file: "template.tsx",
    does: "Like a layout, but it gets a new key when navigation changes the segment directly below it, so the Client Components inside it remount and their state resets.",
  },
  {
    file: "loading.tsx",
    does: "The fallback of a Suspense boundary around the page. It shows at once while the page waits for data.",
  },
  {
    file: "error.tsx",
    does: (
      <>
        The fallback of an error boundary. It must be a Client Component, and receives the thrown value as{" "}
        <Code>error</Code> and a <Code>retry()</Code> function that re-fetches and re-renders the segment.
      </>
    ),
  },
  {
    file: "not-found.tsx",
    does: (
      <>
        Renders when <Code>notFound()</Code> is called inside the segment. <Code>app/not-found.tsx</Code> also covers
        URLs that match no route.
      </>
    ),
  },
  {
    file: "global-error.tsx",
    does: (
      <>
        Only at the root of <Code>app/</Code>: replaces the root layout when it fails, so it renders its own{" "}
        <Code>{"<html>"}</Code> and <Code>{"<body>"}</Code>.
      </>
    ),
  },
  {
    file: "default.tsx",
    does: "The fallback for a parallel route slot when Next.js can’t tell what it showed, after a full page load.",
  },
  {
    file: "route.ts",
    does: "An HTTP endpoint that answers with a Response. It can’t share a folder with page.tsx, and no layout wraps it.",
  },
];

// Then: the Pages Router's two app-wide files, from its custom document and custom app docs.
const THEN_DOCUMENT_AND_APP = `
  // pages/_document.tsx: the HTML document, rendered only on the server
  import { Html, Head, Main, NextScript } from "next/document";

  export default function Document() {
    return (
      <Html lang="en">
        <Head />
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }

  // pages/_app.tsx: wraps every page, the only place for global CSS
  import type { AppProps } from "next/app";
  import { SiteHeader } from "../components/site-header";
  import "../styles/globals.css";

  export default function MyApp({ Component, pageProps }: AppProps) {
    return (
      <>
        <SiteHeader />
        <Component {...pageProps} />
      </>
    );
  }
`;

// Now: trimmed from app/layout.tsx, this app's root layout. It lives outside
// this module's folder because a project has one root layout (fonts, the
// description, attributes and the skip link are left out here).
const NOW_ROOT_LAYOUT = `
  // app/layout.tsx: one root layout replaces both files
  import type { Metadata } from "next";
  import { SiteFooter } from "@/components/site/site-footer";
  import { SiteHeader } from "@/components/site/site-header";
  import "./globals.css";

  export const metadata: Metadata = {
    title: {
      default: "React & Next.js Refresher",
      template: "%s | React & Next.js Refresher",
    },
  };

  export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
      <html lang="en">
        <body>
          <SiteHeader />
          <main id="main-content">{children}</main>
          <SiteFooter />
        </body>
      </html>
    );
  }
`;

/**
 * Lesson: the reserved file names in a segment, the fixed order in which
 * Next.js nests them, and what that order means for errors and loading states.
 */
export function SpecialFilesLesson() {
  return (
    <Lesson {...lessonProps(page, "special-files")}>
      <Prose>
        <p>
          Inside a segment’s folder, a handful of file names are reserved. Each one gives Next.js a piece of the
          segment’s UI, or in the case of <Code>route.ts</Code>, an endpoint instead of UI. Metadata files such as{" "}
          <Code>favicon.ico</Code> follow their own rules. Any other file is yours to name, and isn’t routed.
        </p>
      </Prose>

      <dl className="my-6 grid max-w-[68ch] gap-x-6 gap-y-3 sm:grid-cols-[max-content_minmax(0,1fr)]">
        {SPECIAL_FILES.map((entry) => (
          <div key={entry.file} className="contents">
            <dt className="font-mono text-[0.92rem] font-bold text-ink sm:pt-0.5">{entry.file}</dt>
            <dd className="mb-2 text-ink-2 sm:mb-0">{entry.does}</dd>
          </div>
        ))}
      </dl>

      <Prose>
        <p>
          You never render these components yourself. Next.js builds the tree for each segment in a fixed order:{" "}
          <Code>layout</Code>, then <Code>template</Code>, then <Code>error</Code> as an error boundary, then{" "}
          <Code>loading</Code> as a Suspense boundary, then <Code>not-found</Code>, and finally the{" "}
          <Code>page</Code>. A child segment’s tree nests inside its parent’s, in place of the page.
        </p>
        <p>
          That order explains most surprises. A boundary only handles what renders inside it, so an{" "}
          <Code>error.tsx</Code> catches errors from the page and from child segments, but not from the{" "}
          <Code>layout.tsx</Code> or <Code>template.tsx</Code> next to it: those go to the parent segment’s error
          boundary, and errors in the root layout go to <Code>global-error.tsx</Code>. In the same way,{" "}
          <Code>loading.tsx</Code> sits inside the layout, so the layout stays on screen while the page loads.
        </p>
      </Prose>

      <Demo
        title="Build a segment and break it"
        kind="client"
        file={["app/(lessons)/architecture/_demos/segment-builder.tsx", "app/(lessons)/architecture/_lib/segment-files.ts"]}
        instructions="Turn files on and off, then pick what happens. The outlined box is the one that handles it, and faded boxes are replaced by its fallback."
      >
        <SegmentBuilder />
      </Demo>

      <KeyPoints>
        <li>
          With <Code>error.tsx</Code> on, a throwing page is replaced by the error UI, while the layout and template
          around the boundary stay on screen.
        </li>
        <li>
          Turn off <Code>loading.tsx</Code> and pick “page.tsx waits for data”: a boundary in a parent segment takes
          over, and its fallback hides this segment’s layout too.
        </li>
        <li>
          “layout.tsx throws an error” never reaches this segment’s <Code>error.tsx</Code>, which sits inside the
          layout.
        </li>
        <li>
          Choose <Code>route.ts</Code> and every wrapper disappears: route handlers don’t render inside layouts.
        </li>
      </KeyPoints>

      <Prose>
        <p>
          The routing page has a real segment with all three state files, and posts that load slowly, fail or
          don’t exist: <a href="/architecture/routing#loading-and-errors">loading, error and not-found states</a>.
        </p>
      </Prose>

      <ThenVsNow
        title="_document and _app become the root layout"
        then={{ label: "pages/_document.tsx and pages/_app.tsx", code: THEN_DOCUMENT_AND_APP }}
        now={{ label: "app/layout.tsx, a root layout", code: NOW_ROOT_LAYOUT, note: "Trimmed from this app’s app/layout.tsx." }}
      >
        <p>
          The root layout renders the real <Code>{"<html>"}</Code> and <Code>{"<body>"}</Code> tags, so{" "}
          <Code>{"<Html>"}</Code>, <Code>{"<Main />"}</Code> and <Code>{"<NextScript />"}</Code> are gone, and the{" "}
          <Code>metadata</Code> export replaces <Code>{"<Head>"}</Code>. The title template fills in each page’s own
          title: this page’s <Code>metadata</Code> sets the title to “Project anatomy”, and the tab reads “Project
          anatomy | React & Next.js Refresher”.
        </p>
        <p>
          The bigger change is that layouts nest. <Code>_app</Code> was one wrapper for the whole site. Here the root
          layout holds the header and footer, and <Code>app/(lessons)/layout.tsx</Code> adds the sidebar for lesson
          pages only. Global CSS is no longer limited to one file either: any layout, page or component can import
          it.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          With Cache Components, the prerendered shell is sent first, and sending it fixes the status at{" "}
          <Code>200</Code>. A <Code>notFound()</Code> call that runs at request time then streams the not-found UI
          with a <Code>noindex</Code> robots tag, but the status stays <Code>200</Code>. It only returns a{" "}
          <Code>404</Code> when it runs before the response starts, such as during prerendering. If you need a real{" "}
          <Code>404</Code> for unknown slugs, check them in Proxy (<Code>proxy.ts</Code>), then rewrite to a
          not-found route or return a <Code>404</Code> response from there.
        </p>
      </Callout>

      <Callout tone="rule">
        <p>
          Put a boundary where you want its fallback to start. Everything outside it stays on screen, so a{" "}
          <Code>loading.tsx</Code> or <Code>error.tsx</Code> next to the page keeps the segment’s layout visible, and
          one in a parent segment replaces this segment’s layout as well.
        </p>
      </Callout>
    </Lesson>
  );
}
