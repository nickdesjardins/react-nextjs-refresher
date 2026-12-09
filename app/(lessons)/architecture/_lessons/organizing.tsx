import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { RouteResolver } from "../_demos/route-resolver";

const page = getPage(architectureModule, "/architecture");

// Then: in the Pages Router every file in pages/ is a route, so colocating
// needs pageExtensions (from the pageExtensions docs, Pages Router section).
const THEN_PAGES_COLOCATION = `
  pages/
    blog/
      [slug].tsx          /blog/hello-world
      post-card.tsx       /blog/post-card, a route by accident
  components/
    post-card.tsx         safe: outside pages/

  // next.config.js, to keep components in pages/ anyway
  module.exports = {
    pageExtensions: ["page.tsx", "page.ts"],
  };
  // ...then rename every page: [slug].page.tsx, _app.page.tsx
`;

// Now: this module's real folder, trimmed. Check it with the explorer in the
// first lesson, or in your editor.
const NOW_THIS_FOLDER = `
  app/
    (lessons)/              route group: adds nothing to the URL
      layout.tsx            the sidebar around every lesson page
      architecture/
        page.tsx            /architecture
        _lessons/           private: never routed
          organizing.tsx    this lesson
        _demos/             private
          route-resolver.tsx
          route-resolver.test.tsx
        _lib/               private
          resolve-route.ts
          resolve-route.test.ts
        _components/        private
        rendering/
          page.tsx          /architecture/rendering
`;

/**
 * Lesson: colocation is safe because only page and route files are routed;
 * private folders (_name) and route groups ((name)) make intent explicit.
 */
export function OrganizingLesson() {
  return (
    <Lesson {...lessonProps(page, "organizing")}>
      <Prose>
        <p>
          A segment is only routed through its <Code>page.tsx</Code> or <Code>route.ts</Code>, so any other file can
          sit right next to a route: components, helpers, styles and tests. <Code>app/blog/post-card.tsx</Code> is
          never served, and even in a public segment, only what the page or route handler returns reaches the
          browser. Keeping code next to the route that uses it is called colocation.
        </p>
        <p>
          Two folder conventions make your intent explicit. A <strong>private folder</strong> starts with an
          underscore, like <Code>_components</Code>: Next.js skips the folder and everything inside it, even a file
          named <Code>page.tsx</Code>. This page’s code lives in four of them, <Code>_lessons</Code>,{" "}
          <Code>_demos</Code>, <Code>_lib</Code> and <Code>_components</Code>. If you need a URL segment that really
          starts with an underscore, name the folder <Code>%5Fname</Code>, the URL-encoded underscore.
        </p>
        <p>
          A <strong>route group</strong> is a folder in parentheses, like <Code>(lessons)</Code>. It’s left out of the
          URL, but a layout inside it still wraps the routes inside it. That’s how this app gives every lesson page a
          sidebar while the home page, outside the group, has none. Groups can also hold several root layouts, one per
          section of a site. Moving between two root layouts triggers a full page load.
        </p>
        <p>
          Neither convention is required. Shared code can also live outside <Code>app/</Code>, as this app’s{" "}
          <Code>components/</Code> and <Code>lib/</Code> folders do. The docs’ advice is to pick one strategy and
          use it everywhere. Private folders also keep your file names clear of special names Next.js might add
          later.
        </p>
      </Prose>

      <Demo
        title="Where would this file be served?"
        kind="client"
        file={["app/(lessons)/architecture/_demos/route-resolver.tsx", "app/(lessons)/architecture/_lib/resolve-route.ts"]}
        instructions="Type a path under app/, or pick an example. The resolver says where the file is served, or why it isn’t, and reads each part of the path."
      >
        <RouteResolver />
      </Demo>

      <KeyPoints>
        <li>
          This lesson’s own file, <Code>app/(lessons)/architecture/_lessons/organizing.tsx</Code>, has no URL:{" "}
          <Code>_lessons</Code> is private.
        </li>
        <li>
          <Code>app/(shop)/cart/page.tsx</Code> is served at <Code>/cart</Code>, because the group adds nothing to
          the URL.
        </li>
        <li>
          <Code>app/blog/post-card.tsx</Code> isn’t served either, with no underscore anywhere: it isn’t a page or a
          route file.
        </li>
        <li>
          <Code>app/%5Fdrafts/page.tsx</Code> is served at <Code>/_drafts</Code>.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Colocation needed configuration, now it’s the default"
        then={{ label: "pages/: every file is a page", code: THEN_PAGES_COLOCATION, lang: "text" }}
        now={{
          label: "app/: only page and route files are routed",
          code: NOW_THIS_FOLDER,
          lang: "text",
          note: "This module’s real folder, trimmed.",
        }}
      >
        <p>
          In the Pages Router, any component file in <Code>pages/</Code> became a page. Components and tests had to
          live elsewhere, or <Code>pageExtensions</Code> had to be set to something like <Code>page.tsx</Code>, with
          every page renamed to match, <Code>_app</Code> and <Code>_document</Code> included.
        </p>
        <p>
          In <Code>app/</Code>, only page and route files are routed, so colocating needs no configuration. Private
          folders and route groups are naming conventions rather than settings, which means you can read a route’s
          URL and its layouts straight from the tree.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          Routes in different groups must not resolve to the same URL. <Code>(marketing)/about/page.tsx</Code> and{" "}
          <Code>(shop)/about/page.tsx</Code> would both be <Code>/about</Code>, and Next.js reports an error.
        </p>
      </Callout>
    </Lesson>
  );
}
