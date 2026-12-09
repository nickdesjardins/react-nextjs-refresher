import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { PostDirectory } from "../_components/post-directory";

const page = getPage(architectureModule, "/architecture/routing");

// Then: Pages Router, pages/posts/[slug].tsx. fallback: true is the mode that
// matches this app's setup (Cache Components with Partial Prefetching).
const THEN_STATIC_PATHS = `
  export async function getStaticPaths() {
    return {
      paths: [{ params: { slug: "folders-become-urls" } }, { params: { slug: "params-is-a-promise" } }],
      fallback: true, // other slugs render on their first request
    };
  }

  export async function getStaticProps({ params }) {
    const post = await getPost(params.slug);
    if (!post) return { notFound: true };
    return { props: { post } };
  }

  export default function PostPage({ post }) {
    const router = useRouter();
    // While an unlisted slug renders, the page runs with empty props.
    if (router.isFallback) return <p>Loading…</p>;

    return <h1>{post.title}</h1>;
  }
`;

// Now: trimmed from ../posts/[slug]/page.tsx.
const NOW_STATIC_PARAMS = `
  export function generateStaticParams() {
    return prerenderedSlugs().map((slug) => ({ slug }));
  }

  export default async function PostPage({ params }: PageProps<"/architecture/routing/posts/[slug]">) {
    const { slug } = await params;
    const post = await getPost(slug);
    if (!post) notFound(); // renders ./not-found.tsx

    return (
      <article>
        <h1>{post.title}</h1>
        {post.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </article>
    );
  }
`;

/**
 * Lesson: a [slug] folder is a dynamic segment, params is a promise,
 * generateStaticParams picks what the build renders, and unknown slugs call
 * notFound().
 */
export function DynamicSegmentsLesson() {
  return (
    <Lesson {...lessonProps(page, "dynamic-segments")}>
      <Prose>
        <p>
          A folder whose name sits in square brackets is a <strong>dynamic segment</strong>. The{" "}
          <Code>posts/[slug]</Code> folder matches <Code>/architecture/routing/posts/</Code> followed by any single
          segment, and its page receives that segment as <Code>params.slug</Code>. <Code>params</Code> is a promise: a
          Server Component reads it with <Code>await</Code>, and a Client Component page can read it with{" "}
          <Code>use()</Code>. Next.js 16 removed the synchronous access that version 15 still allowed.
        </p>
        <p>
          <Code>generateStaticParams</Code> decides which values <Code>next build</Code> renders ahead of time. This
          route returns two slugs, so those two posts become complete HTML during the build. With Cache Components it
          has to return at least one entry, because the build renders the route with those samples to check it. An
          empty array is a build error.
        </p>
        <p>
          Every other slug still works: the server renders it when someone asks for it. For those, the build
          prerenders an <strong>App Shell</strong>, the part of the route that doesn’t depend on the slug, which here
          is the layouts plus the <Code>loading.tsx</Code> fallback. With Partial Prefetching on, as it is in this
          app, the first visitor to an unlisted slug gets that shell at once while the post streams in. When the
          post’s data is cached, Next.js also stores the finished page for the next visitor. There’s no{" "}
          <Code>dynamicParams</Code> switch under Cache Components, so turning away a slug is the page’s job: it calls{" "}
          <Code>notFound()</Code>.
        </p>
        <p>
          The page types its props with <Code>{'PageProps<"/architecture/routing/posts/[slug]">'}</Code>, a global type
          that <Code>next dev</Code>, <Code>next build</Code> and <Code>next typegen</Code> generate from your folders.
          It types <Code>params.slug</Code> without a hand-written interface. Route groups such as{" "}
          <Code>(lessons)</Code> are left out of the route string.
        </p>
      </Prose>

      <Demo
        title="One dynamic route, five addresses"
        kind="server"
        file={[
          "app/(lessons)/architecture/routing/posts/[slug]/page.tsx",
          "app/(lessons)/architecture/routing/_lib/posts.ts",
          "app/(lessons)/architecture/routing/_components/post-directory.tsx",
        ]}
        instructions="Open each address and look at the params.slug row on the post, then come back with the browser’s Back button."
      >
        <PostDirectory />
      </Demo>

      <KeyPoints>
        <li>
          Every post shows the slug from the address bar in its <Code>params.slug</Code> row: one page file serves all
          of them.
        </li>
        <li>
          The two listed posts open with their content in place. The slow unlisted post, “Rendered on request”, shows{" "}
          <Code>loading.tsx</Code> for about two seconds first.
        </li>
        <li>
          A slug with no post renders <Code>not-found.tsx</Code>, while the sidebar and header stay where they were.
        </li>
        <li>
          After <Code>npm run build</Code>, the build output lists both slugs as static under{" "}
          <Code>/architecture/routing/posts/[slug]</Code>, plus a partially prerendered row for <Code>[slug]</Code>{" "}
          itself: the App Shell that every other slug starts from.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="getStaticPaths then, generateStaticParams now"
        then={{ label: "getStaticPaths and getStaticProps (Pages Router)", code: THEN_STATIC_PATHS }}
        now={{
          label: "generateStaticParams and an async page",
          code: NOW_STATIC_PARAMS,
          note: "Trimmed from the post route above.",
        }}
      >
        <p>
          <Code>getStaticPaths</Code> returned paths and a fallback mode, <Code>getStaticProps</Code> received{" "}
          <Code>params</Code> and returned props, and with <Code>fallback: true</Code> the component had to check{" "}
          <Code>router.isFallback</Code> while an unlisted path rendered with empty props. Now{" "}
          <Code>generateStaticParams</Code> returns plain objects, the page awaits <Code>params</Code> and loads its own
          data, and <Code>loading.tsx</Code> is the fallback, so the component never renders without its data.
        </p>
        <p>
          The fallback modes map onto Cache Components. With Partial Prefetching, as here, an unlisted slug gets the
          App Shell immediately and the finished page is stored, which is what <Code>fallback: true</Code> did.{" "}
          <Code>{'fallback: "blocking"'}</Code> matches awaiting <Code>params</Code> outside every Suspense boundary,{" "}
          <Code>loading.tsx</Code> included, with Partial Prefetching off. <Code>fallback: false</Code> has no setting
          under Cache Components: call <Code>notFound()</Code> for slugs you don’t serve.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="Never return an empty array">
        <p>
          With Cache Components, a <Code>generateStaticParams</Code> that returns <Code>[]</Code> fails the build. If
          your data source can be empty at build time, return a placeholder such as{" "}
          <Code>{'{ slug: "__placeholder__" }'}</Code> and call <Code>notFound()</Code> for it in the page.
        </p>
      </Callout>

      <Callout tone="note" title="Development renders everything on request">
        <p>
          <Code>next dev</Code> renders every page when it’s requested and prefetches nothing, so here the listed
          posts aren’t served as prebuilt HTML. To see prebuilt HTML and the App Shell at work, run{" "}
          <Code>npm run build</Code> and <Code>npm start</Code>.
        </p>
      </Callout>
    </Lesson>
  );
}
