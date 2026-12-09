import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { AppTreeExplorer } from "../_demos/app-tree-explorer";

const page = getPage(architectureModule, "/architecture");

// Then: the same routes as on the right, laid out the Pages Router way, where
// each file in pages/ is a route.
const THEN_PAGES_TREE = `
  pages/
    _app.tsx                wraps every page
    index.tsx               /
    architecture/
      index.tsx             /architecture
      routing/
        posts/
          [slug].tsx        /architecture/routing/posts/a-post
`;

// Now: this app's real app/ folder, trimmed to a few routes. The explorer
// above shows every route, and ../_lib/app-tree.test.ts checks its data
// against the disk.
const NOW_APP_TREE = `
  app/
    layout.tsx              wraps every page
    page.tsx                /
    (lessons)/              adds nothing to the URL
      layout.tsx            wraps every lesson page
      architecture/
        page.tsx            /architecture
        routing/
          posts/            no page.tsx: not a route
            [slug]/
              page.tsx      /architecture/routing/posts/a-post
              loading.tsx   shown while the post loads
              error.tsx     shown if the post fails to render
`;

/**
 * Lesson: folders are URL segments, page.tsx makes a segment public, and
 * layouts wrap everything below their folder and persist across navigation.
 */
export function FoldersAreRoutesLesson() {
  return (
    <Lesson {...lessonProps(page, "folders-are-routes")}>
      <Prose>
        <p>
          In the App Router, the folders under <Code>app/</Code> are the URL. Each folder is a route segment, the piece
          of the path between two slashes, so <Code>app/blog/authors/</Code> maps to <Code>/blog/authors</Code>.
          Nesting folders nests segments.
        </p>
        <p>
          A folder on its own serves nothing. A segment becomes public once it holds a <Code>page.tsx</Code>, the UI
          for that URL, or a <Code>route.ts</Code>, an HTTP endpoint that returns a Response. Other file names
          describe a role rather than a URL: <Code>layout.tsx</Code> is UI shared by everything below its folder, and
          the next lesson covers the rest.
        </p>
        <p>
          Layouts nest the way folders do. In this app, <Code>app/layout.tsx</Code> wraps every route, and{" "}
          <Code>app/(lessons)/layout.tsx</Code> adds the sidebar around every lesson page. When you move between pages
          that share a layout, the layout stays mounted and doesn’t re-render, so its state survives. The navigation
          page shows this in{" "}
          <a href="/architecture/navigation#persistent-layouts">layouts persist, and hidden pages keep their state</a>.
        </p>
      </Prose>

      <Demo
        title="This app’s app folder"
        kind="client"
        file={["app/(lessons)/architecture/_demos/app-tree-explorer.tsx", "app/(lessons)/architecture/_lib/app-tree.ts"]}
        instructions="Select any file or folder. The panel shows the URL it serves, or why it has none, and the layouts that wrap it. Turn on the switch to see every page’s URL at once."
      >
        <AppTreeExplorer />
      </Demo>

      <KeyPoints>
        <li>
          <Code>app/(lessons)/hooks/page.tsx</Code> is served at <Code>/hooks</Code>: the <Code>(lessons)</Code> folder
          adds nothing to the URL.
        </li>
        <li>
          <Code>routing/posts/</Code> has no <Code>page.tsx</Code>, so <Code>/architecture/routing/posts</Code> isn’t a
          route, while its <Code>[slug]</Code> child is.
        </li>
        <li>
          Every lesson page is wrapped by <Code>app/layout.tsx</Code> and then <Code>app/(lessons)/layout.tsx</Code>.
          The home page gets only the first.
        </li>
        <li>
          <Code>layout.tsx</Code>, <Code>loading.tsx</Code> and <Code>error.tsx</Code> never have a URL of their own:
          they shape the pages around them.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="The file was the route, now the folder is"
        then={{ label: "pages/: each file is a route", code: THEN_PAGES_TREE, lang: "text" }}
        now={{
          label: "app/: each folder is a segment, and file names give roles",
          code: NOW_APP_TREE,
          lang: "text",
          note: "This app’s real folder, trimmed. The URLs match the left side.",
        }}
      >
        <p>
          In the Pages Router, the file <Code>[slug].tsx</Code> was the route, and anything that wrapped it lived in{" "}
          <Code>_app.tsx</Code> or in a <Code>getLayout</Code> function on the page. In <Code>app/</Code>, the route is
          the <Code>[slug]</Code> folder and the files inside it name their jobs, so a segment carries its own layout,
          loading UI and error boundary next to its page.
        </p>
        <p>
          The URLs themselves don’t change, and square brackets still mark dynamic segments. What changed is where the
          code for a route lives, and how much of the screen each file controls.
        </p>
      </ThenVsNow>

      <Callout tone="note">
        <p>
          Pages and layouts are Server Components by default: they render on the server, and their code isn’t sent to
          the browser unless you opt in with <Code>{'"use client"'}</Code>. The rendering page starts with{" "}
          <a href="/architecture/rendering#server-by-default">server by default, client by choice</a>.
        </p>
      </Callout>
    </Lesson>
  );
}
