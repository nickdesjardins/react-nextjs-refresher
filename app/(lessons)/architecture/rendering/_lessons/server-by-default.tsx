import { Boundary } from "@/components/lesson/boundary";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { FilePath } from "@/components/lesson/file-path";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { SourcePanel } from "../_components/source-panel";
import { CounterIsland } from "../_demos/counter-island";

const page = getPage(architectureModule, "/architecture/rendering");

// Then: a React 18 component that highlights code in the browser. Prism and
// its grammars ship in the bundle and run on every visitor's device.
const THEN_CLIENT_HIGHLIGHT = `
  import Prism from "prismjs";
  import "prismjs/components/prism-jsx";

  export function CodeSample({ code }) {
    // Runs in the browser after the bundle downloads,
    // and again for every visitor.
    const html = Prism.highlight(code, Prism.languages.jsx, "jsx");

    return (
      <pre className="language-jsx">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    );
  }
`;

// Now: trimmed from ../_components/source-panel.tsx.
const NOW_SERVER_HIGHLIGHT = `
  // No "use client": this component runs only on the server.
  import { readFileSync } from "node:fs";
  import path from "node:path";
  import { CodeBlock } from "@/components/lesson/code-block";

  export function SourcePanel() {
    // Runs during the prerender; the result joins the static shell.
    const source = readFileSync(path.join(process.cwd(), ISLAND_FILE), "utf8");

    // CodeBlock is an async Server Component that runs Shiki.
    return <CodeBlock code={source} title={ISLAND_FILE} />;
  }
`;

const ISLAND_PATH = "app/(lessons)/architecture/rendering/_demos/counter-island.tsx";
const PANEL_PATH = "app/(lessons)/architecture/rendering/_components/source-panel.tsx";

/**
 * Lesson: components are Server Components unless a "use client" entry
 * point pulls them into the client bundle. Server Components can read files
 * and secrets and send no component JavaScript to the browser.
 *
 * Server Component: the demo's server panel runs here, and the only client
 * code is the <CounterIsland> leaf.
 */
export function ServerByDefaultLesson() {
  return (
    <Lesson {...lessonProps(page, "server-by-default")}>
      <Prose>
        <p>
          In the App Router, components are Server Components unless you say otherwise. Layouts and pages start on the
          server, and so does every component they import, until an import reaches a file marked{" "}
          <Code>&quot;use client&quot;</Code>. A Server Component runs while the page is prerendered at build time or
          when a request arrives, and its code never reaches the browser. Only its rendered result arrives: on the first
          visit, HTML plus the RSC payload, a serialized description of the component tree; on later navigations, the
          RSC payload alone.
        </p>
        <p>
          Because they run only on the server, Server Components can do things browser code can’t. They can be{" "}
          <Code>async</Code> and await data while they render, read files and databases directly, and use API keys
          without exposing them: only environment variables prefixed with <Code>NEXT_PUBLIC_</Code> are included in the
          client bundle. The libraries they use, such as a syntax highlighter, add nothing to the JavaScript your
          visitors download.
        </p>
        <p>
          <Code>&quot;use client&quot;</Code> marks an entry point into the client bundle. The marked file, everything it
          imports and the components it renders directly all ship to the browser, so the directive belongs on small
          interactive leaves. Client Components aren’t browser-only, though. On a first visit they render on the server
          to HTML, then again in the browser to hydrate, which attaches their event handlers.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full max-w-lg border-collapse text-left text-[0.95rem]">
            <caption className="pb-2 text-left text-sm text-ink-3">Where each kind of component runs</caption>
            <thead>
              <tr className="border-b border-rule-strong">
                <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                  Component
                </th>
                <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                  Renders on the server
                </th>
                <th scope="col" className="py-1.5 font-semibold text-ink">
                  Runs in the browser
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-rule">
                <th scope="row" className="py-1.5 pr-4 font-semibold text-server">
                  Server Component
                </th>
                <td className="py-1.5 pr-4">Yes</td>
                <td className="py-1.5">No</td>
              </tr>
              <tr className="border-b border-rule">
                <th scope="row" className="py-1.5 pr-4 font-semibold text-client-ink">
                  Client Component
                </th>
                <td className="py-1.5 pr-4">Yes, to HTML on a first visit</td>
                <td className="py-1.5">Yes</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Prose>

      <Demo
        title="A server panel and a client island"
        kind="mixed"
        file={[PANEL_PATH, ISLAND_PATH]}
        instructions="Click “Add one” to use the island. The listing is the island’s own source file. With “Outline components” on in the header, the solid outline marks what rendered only on the server and the dashed outline marks what also runs in your browser."
      >
        <div className="grid gap-x-6 gap-y-8 pt-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Boundary kind="server" label="<SourcePanel> (server)" className="min-w-0 p-3">
            <SourcePanel />
          </Boundary>
          <Boundary kind="client" label="<CounterIsland> (client)" className="self-start p-3">
            <CounterIsland />
          </Boundary>
        </div>
        <dl className="mt-6 grid gap-3 border-t border-rule pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-ink">Sent to your browser</dt>
            <dd className="text-ink-2">
              <Code>counter-island.tsx</Code> and the <Code>Button</Code> it imports
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">Stayed on the server</dt>
            <dd className="text-ink-2">
              <Code>source-panel.tsx</Code>, <Code>node:fs</Code> and Shiki, the code that read and highlighted the file
            </dd>
          </div>
        </dl>
      </Demo>

      <KeyPoints>
        <li>The counter responds to clicks: it’s the only part of this demo whose JavaScript your browser downloaded.</li>
        <li>
          The listing is real file content. The server read it from disk with <Code>node:fs</Code> while prerendering
          the page, something code in a browser can’t do.
        </li>
        <li>The highlighting is already in the HTML: Shiki ran on the server, so none of it is in the client bundle.</li>
        <li>The server panel has no effect, no fetch and no loading state. It read the file while it rendered.</li>
      </KeyPoints>

      <ThenVsNow
        title="Highlighting in the browser then, on the server now"
        then={{ label: "A Client Component that highlights with Prism (React 18)", code: THEN_CLIENT_HIGHLIGHT }}
        now={{
          label: "A Server Component that reads and highlights on the server",
          code: NOW_SERVER_HIGHLIGHT,
          note: "Trimmed from the demo’s server panel.",
        }}
      >
        <p>
          Before Server Components, every component followed what React now calls the Client Component model. Server
          rendering could produce its HTML, but the same code also shipped to the browser to hydrate that HTML. Every
          library a component called while rendering, from highlighters to markdown parsers, was part of the bundle.
          Now that work runs on the server, next to the data, and the browser receives the result.
        </p>
        <p>
          This app works that way for every code sample on the site. <FilePath path="components/lesson/code-block.tsx" />{" "}
          is an async Server Component that calls <FilePath path="lib/highlight.ts" />, which runs Shiki inside{" "}
          <Code>&quot;use cache&quot;</Code>. Each sample is highlighted once, kept in the static shell and sent as
          plain HTML.
        </p>
      </ThenVsNow>

      <Callout tone="rule">
        <p>
          Put <Code>&quot;use client&quot;</Code> as low in the tree as you can. Everything the marked file imports
          joins the client bundle, so marking a page or a layout ships every component it imports. Mark the interactive
          leaf, and pass server-rendered content into it as props or children, as the next lesson shows in{" "}
          <a href="#the-boundary">what can cross the server/client boundary</a>.
        </p>
      </Callout>

      <Callout tone="gotcha">
        <p>
          Client Components render on the server too. On a first visit their render runs during server rendering before
          it runs in your browser, so reading <Code>window</Code> or <Code>localStorage</Code> while rendering fails
          there. Read browser-only values in an effect, in an event handler, or with{" "}
          <Code>useSyncExternalStore</Code> and a server snapshot.
        </p>
      </Callout>
    </Lesson>
  );
}
