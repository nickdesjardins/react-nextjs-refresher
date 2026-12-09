import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { BoundaryDemo } from "../_components/boundary-demo";

const page = getPage(architectureModule, "/architecture/rendering");

// The errors React's server renderer throws for props it can't send, in the
// order the prose names them: a prop named like an event handler (/^on[A-Z]/),
// any other plain function, and a class instance. Copied from React's RSC
// server source bundled with Next.js
// (next/dist/compiled/react-server-dom-turbopack/cjs/*-server.node.development.js);
// React also prints the offending prop between the lines.
const BOUNDARY_ERRORS = `
  Event handlers cannot be passed to Client Component props.
  If you need interactivity, consider converting part of this to a Client Component.

  Functions cannot be passed directly to Client Components unless you explicitly
  expose it by marking it with "use server". Or maybe you meant to call this
  function rather than return it.

  Only plain objects, and a few built-ins, can be passed to Client Components
  from Server Components. Classes or null prototypes are not supported.
`;

// Then: a Pages Router page. All of it hydrates in the browser, and its
// props have to be JSON-serializable.
const THEN_ONE_CLIENT_TREE = `
  // pages/posts/[id].tsx: the whole page is one client tree.
  import { useState } from "react";
  import { marked } from "marked"; // ships to every visitor

  export async function getServerSideProps({ params }) {
    const post = await db.post.find(params.id);
    // Props must be JSON-serializable: dates travel as strings.
    return { props: { post: { ...post, publishedAt: post.publishedAt.toISOString() } } };
  }

  export default function PostPage({ post }) {
    const [liked, setLiked] = useState(false);
    return (
      <article>
        <h1>{post.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: marked.parse(post.body) }} />
        <button onClick={() => setLiked(!liked)}>{liked ? "Liked" : "Like"}</button>
      </article>
    );
  }
`;

// Now: trimmed from ../_components/boundary-demo.tsx.
const NOW_CLIENT_LEAF = `
  // Server Component. Only <BoundaryReport> has "use client".
  export function BoundaryDemo() {
    const greeting = getGreeting(); // started here, not awaited

    return (
      <BoundaryReport
        sentDate={new Date(SENT_DATE)}
        lessonTitles={new Map(page.lessons.map((l) => [l.id, l.title]))}
        bigNumber={BigInt("9007199254740993")}
        greeting={greeting}
        pingAction={pingServer}
      >
        <ServerFact />
      </BoundaryReport>
    );
  }
`;

/**
 * Lesson: props from a Server Component to a Client Component must be
 * serializable by React, which accepts much more than JSON (Date, Map,
 * BigInt, promises, JSX, Server Functions) but not plain functions or class
 * instances.
 *
 * Server Component: the props are built in ../_components/boundary-demo.tsx
 * and checked by the <BoundaryReport> client leaf.
 */
export function TheBoundaryLesson() {
  return (
    <Lesson {...lessonProps(page, "the-boundary")}>
      <Prose>
        <p>
          A Server Component hands data to a Client Component through props, and those props travel. React serializes
          them into the RSC payload, which is inlined in the page’s HTML on the first visit and fetched on client-side
          navigations. The Next.js docs put the rule in two lines: code crosses through imports, and data crosses
          through props, which must be serializable by React.
        </p>
        <p>
          React’s format is wider than JSON. Primitives (BigInt included), plain objects, arrays, <Code>Date</Code>,{" "}
          <Code>Map</Code>, <Code>Set</Code>, typed arrays, promises, JSX and Server Functions marked with{" "}
          <Code>&quot;use server&quot;</Code> can all cross. A <Code>Date</Code> arrives as a <Code>Date</Code> and a{" "}
          <Code>Map</Code> as a <Code>Map</Code>. A promise arrives pending and settles later, so a Server Component can
          start slow work and hand it down without waiting for it. A Server Function arrives as a reference that calls
          back to the server.
        </p>
        <p>
          Ordinary functions and class instances can’t cross. Passing an event handler such as <Code>onClick</Code>, or
          any other function not marked <Code>&quot;use server&quot;</Code>, throws while the server renders, and so
          does a class instance such as a <Code>URL</Code>. Define handlers inside the Client Component and pass plain
          data. React has one message for each of the three cases, in that order:
        </p>
      </Prose>
      <CodeBlock code={BOUNDARY_ERRORS} lang="text" title="What React throws for props it can’t send" className="my-5" />

      <Demo
        title="Six props, one Client Component"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/rendering/_components/boundary-demo.tsx",
          "app/(lessons)/architecture/rendering/_demos/boundary-report.tsx",
          "app/(lessons)/architecture/rendering/_components/server-fact.tsx",
          "app/(lessons)/architecture/rendering/_lib/actions.ts",
        ]}
        instructions="Read the table: the Client Component computed every result from the prop it received. Then click “Call the Server Action”."
      >
        <div className="pt-3">
          <BoundaryDemo />
        </div>
      </Demo>

      <KeyPoints>
        <li>
          The <Code>Date</Code>, the <Code>Map</Code> and the BigInt pass their type checks: React rebuilt real values.
          JSON would have turned the date into a string and the map into an empty object, and it would have thrown on
          the BigInt.
        </li>
        <li>
          The greeting arrived as a promise and the Client Component unwrapped it with <Code>use()</Code>. The server
          created it, so the component reads the same promise on every render.
        </li>
        <li>
          The <Code>children</Code> row was rendered on the server. The Client Component is its parent, but the Server
          Component that wrote the JSX is its owner, and the owner decides where a component runs.
        </li>
        <li>
          “Call the Server Action” runs <Code>pingServer</Code> on the server and returns a plain object: the Node.js
          version and the time.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="One client tree then, a client leaf now"
        then={{ label: "A Pages Router page that hydrates as a whole", code: THEN_ONE_CLIENT_TREE }}
        now={{
          label: "The page stays on the server and passes props to one client leaf",
          code: NOW_CLIENT_LEAF,
          note: "Trimmed from the demo above.",
        }}
      >
        <p>
          In the Pages Router, a page and everything it rendered hydrated in the browser, including the parts that never
          change after the first paint. Its props came from <Code>getServerSideProps</Code> and had to be
          JSON-serializable, so dates, maps and sets had to be converted by hand.
        </p>
        <p>
          Now the page stays on the server and only the interactive leaf ships. That leaf can still show
          server-rendered content passed as <Code>children</Code> or as any other JSX prop, because the Server Component
          that wrote the JSX owns it. The Server Components module covers this pattern in depth in{" "}
          <a href="/server-components#composition">Server Components inside Client Components</a>.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          Every prop is sent to the browser. Props end up in the RSC payload inlined in the page’s HTML, so give a Client
          Component the fields it uses, never a whole database record that might hold private data.
        </p>
      </Callout>

      <Callout tone="tip">
        <p>
          Name function props <Code>action</Code> or end them in <Code>Action</Code>, as in <Code>pingAction</Code>. A
          Server Function’s type looks like any other function’s, so the Next.js TypeScript plugin flags other
          function-typed props on Client Components.
        </p>
      </Callout>
    </Lesson>
  );
}
