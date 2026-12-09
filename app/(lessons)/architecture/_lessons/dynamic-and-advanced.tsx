import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { ParamsPreview } from "../_components/params-preview";
import { PatternMatcher } from "../_demos/pattern-matcher";
import { resolveRoute } from "../_lib/resolve-route";

const page = getPage(architectureModule, "/architecture");

// Then: a Pages Router dynamic route, after the getStaticPaths and
// getStaticProps docs.
const THEN_STATIC_PATHS = `
  // pages/blog/[slug].tsx
  import type { GetStaticPaths, GetStaticProps } from "next";

  type Props = { slug: string };

  export const getStaticPaths: GetStaticPaths = async () => ({
    paths: [{ params: { slug: "hello-world" } }],
    fallback: "blocking", // render other slugs on their first request
  });

  export const getStaticProps: GetStaticProps<Props, { slug: string }> = async ({ params }) => ({
    props: { slug: params!.slug },
  });

  export default function PostPage({ slug }: Props) {
    return <p>The page received the slug {slug}.</p>;
  }
`;

// Now: trimmed from ../_components/params-preview.tsx, rendered by the demo above.
const NOW_PARAMS_PROMISE = `
  import { Suspense } from "react";

  type PostParams = PageProps<"/architecture/routing/posts/[slug]">["params"];

  export function ParamsPreview({ params }: { params: PostParams }) {
    return (
      <Suspense fallback={<p>Waiting for params…</p>}>
        <PostHeading params={params} />
      </Suspense>
    );
  }

  async function PostHeading({ params }: { params: PostParams }) {
    const { slug } = await params;
    return <p>PostHeading awaited params and received the slug {slug}.</p>;
  }
`;

/**
 * The four intercept markers, applied to one folder so their reach can be
 * compared. The URLs come from resolveRoute(), the same tested rules the
 * resolver demo uses. Rendered on the server: no state, no JavaScript.
 */
const MARKER_BASE = "app/store/shoes/sale/@modal";

const MARKERS: { marker: string; reach: string }[] = [
  { marker: "(.)", reach: "The same level" },
  { marker: "(..)", reach: "One level up" },
  { marker: "(..)(..)", reach: "Two levels up" },
  { marker: "(...)", reach: "The root of app/" },
];

function InterceptMarkerTable() {
  return (
    <div className="my-6 max-w-[68ch] overflow-x-auto rounded-lg border border-rule bg-surface">
      <table className="w-full border-collapse text-left text-[0.92rem]">
        <caption className="px-3 pt-3 text-left text-sm text-ink-3">
          Each folder sits in <Code>{MARKER_BASE}/</Code> and holds <Code>[id]/page.tsx</Code>.
        </caption>
        <thead>
          <tr className="border-b border-rule text-sm text-ink-3">
            <th scope="col" className="px-3 py-2.5 font-semibold">
              Folder
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              Matches segments at
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              Intercepts
            </th>
          </tr>
        </thead>
        <tbody>
          {MARKERS.map(({ marker, reach }) => {
            const folder = `${marker}photo`;
            const intercepted = resolveRoute(`${MARKER_BASE}/${folder}/[id]/page.tsx`).url;
            return (
              <tr key={marker} className="border-b border-rule align-top last:border-b-0">
                <th scope="row" className="px-3 py-2.5 font-mono font-semibold text-ink">
                  {folder}
                </th>
                <td className="px-3 py-2.5 text-ink-2">{reach}</td>
                <td className="break-all px-3 py-2.5 font-mono text-ink">{intercepted ?? "Unclear"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Lesson: dynamic segments and their params promise, then parallel routes
 * (@slot) and intercepting routes ((.) and friends).
 */
export function DynamicAndAdvancedLesson() {
  return (
    <Lesson {...lessonProps(page, "dynamic-and-advanced")}>
      <Prose>
        <p>
          A folder name in square brackets is a <strong>dynamic segment</strong>. <Code>app/blog/[slug]/page.tsx</Code>{" "}
          matches <Code>/blog/hello-world</Code> and <Code>/blog/recap</Code>, and the page receives the value under
          the folder’s name: <Code>{'{ slug: "hello-world" }'}</Code>. Two variants match more than one segment. A{" "}
          <strong>catch-all</strong>, <Code>[...slug]</Code>, matches one or more and passes them as an array. An{" "}
          <strong>optional catch-all</strong>, <Code>[[...slug]]</Code>, also matches the route with none, and then{" "}
          <Code>slug</Code> is <Code>undefined</Code>.
        </p>
      </Prose>

      <Demo
        title="Which URLs does this route match?"
        kind="client"
        file={["app/(lessons)/architecture/_demos/pattern-matcher.tsx", "app/(lessons)/architecture/_lib/match-segment.ts"]}
        instructions="Pick a route file, then type a URL or try the examples. A match shows the params the page receives and their type."
      >
        <PatternMatcher />
      </Demo>

      <Prose>
        <p>
          The <Code>params</Code> prop is a Promise. Await it in an async Server Component, or unwrap it with React’s{" "}
          <Code>use()</Code> in a Client Component. Next.js 15 still let you read it synchronously for compatibility;
          Next.js 16 removed that. For types, use the global <Code>PageProps</Code>, <Code>LayoutProps</Code> and{" "}
          <Code>RouteContext</Code> helpers with the route as a string literal. <Code>next dev</Code>,{" "}
          <Code>next build</Code> and <Code>next typegen</Code> generate them from your folders, so a typo in the
          route is a type error.
        </p>
        <p>
          With Cache Components, param values are unknown while Next.js prerenders, unless{" "}
          <Code>generateStaticParams</Code> lists some. Without it, read params inside{" "}
          <Code>{"<Suspense>"}</Code>, or under a <Code>loading.tsx</Code>, so the rest of the page still goes into
          the static shell. With it, the page can await params at the top: the listed values render at build time,
          and others render on their first request and are then saved. Either way, a layout should pass the promise
          down to the component that needs it rather than await it at the top, so the layout itself can be
          prerendered.
        </p>
      </Prose>

      <Demo
        title="Awaiting params inside Suspense"
        kind="server"
        file="app/(lessons)/architecture/_components/params-preview.tsx"
        instructions={
          <>
            Nothing to click. This Server Component is typed with the routing lab’s post route and receives a params
            promise, as that page does. Here the promise is <Code>{'Promise.resolve({ slug: "hello-world" })'}</Code>.
          </>
        }
      >
        <ParamsPreview params={Promise.resolve({ slug: "hello-world" })} />
      </Demo>

      <Prose>
        <p>
          Two more folder conventions change what renders without adding to the URL. A folder starting with{" "}
          <Code>@</Code> is a <strong>slot</strong>, part of a <strong>parallel route</strong>. Slots aren’t
          segments: the parent layout receives each one as a prop next to <Code>children</Code>, which is itself an
          implicit slot, and renders them alongside it. Slots can be navigated independently, and{" "}
          <Code>default.tsx</Code> says what a slot shows when nothing in it matches the URL and Next.js has no earlier
          state to keep, such as after a full page load.
        </p>
        <p>
          A folder starting with <Code>(.)</Code>, <Code>(..)</Code> or <Code>(...)</Code> is an{" "}
          <strong>intercepting route</strong>. When a client-side navigation that starts in the segment holding the
          folder, or a page below it, goes to the URL it intercepts, it renders within the current layout instead of
          the real page, while the address bar shows the intercepted URL. A refresh, a shared link or a link from
          anywhere else renders the real page instead. The markers count route segments, not
          folders, so a slot folder doesn’t count as a level:
        </p>
      </Prose>

      <InterceptMarkerTable />

      <Prose>
        <p>
          Together they make a modal with a real URL: a slot holds an intercepting copy of the photo route, so a
          click opens the photo over the list, and reloading shows the full photo page. The routing page builds one
          in <a href="/architecture/routing#parallel-intercepting">a modal from parallel and intercepted routes</a>,
          next to a real dynamic segment in{" "}
          <a href="/architecture/routing#dynamic-segments">dynamic segments and generateStaticParams</a>.
        </p>
      </Prose>

      <KeyPoints>
        <li>
          <Code>/blog/2024/recap</Code> doesn’t match <Code>[slug]</Code>, which takes exactly one segment. A
          catch-all would take both.
        </li>
        <li>
          <Code>/docs</Code> doesn’t match <Code>[...slug]</Code>, but <Code>/shop</Code> matches{" "}
          <Code>[[...slug]]</Code> with <Code>slug</Code> undefined.
        </li>
        <li>The params type follows the brackets: a string, an array of strings, or an optional array.</li>
        <li>
          In the table, <Code>(.)photo</Code> intercepts a photo route inside <Code>sale</Code>, not inside{" "}
          <Code>@modal</Code>: slot folders don’t count as levels.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="getStaticPaths and props then, a params promise now"
        then={{ label: "getStaticPaths and getStaticProps (Pages Router)", code: THEN_STATIC_PATHS }}
        now={{ label: "Awaiting params inside Suspense", code: NOW_PARAMS_PROMISE, note: "Trimmed from the demo above." }}
      >
        <p>
          In the Pages Router, params reached the page through a data function: <Code>getStaticPaths</Code> listed
          the paths to build, <Code>getStaticProps</Code> turned params into props, and components further down read
          them from <Code>useRouter().query</Code>, where every value is <Code>string | string[] | undefined</Code>.
        </p>
        <p>
          Now the page or layout receives params as a promise and can hand it to whichever Server Component awaits
          it, and the generated types know the route’s exact keys. <Code>getStaticPaths</Code> became{" "}
          <Code>generateStaticParams</Code>, which returns the param objects themselves, such as{" "}
          <Code>{'[{ slug: "hello-world" }]'}</Code>. Client Components read the current params with{" "}
          <Code>useParams()</Code> from <Code>next/navigation</Code>.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha">
        <p>
          With Cache Components, <Code>generateStaticParams</Code> must return at least one entry: an empty array is
          a build error. If you can’t list any values at build time, leave the function out and read the params
          inside <Code>{"<Suspense>"}</Code>.
        </p>
      </Callout>
    </Lesson>
  );
}
