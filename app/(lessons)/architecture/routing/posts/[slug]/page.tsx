/**
 * Route: /architecture/routing/posts/[slug]
 *
 * Teaches a dynamic segment: the folder name in square brackets becomes
 * `params.slug`, generateStaticParams picks the slugs `next build` renders
 * ahead of time, and an unknown slug calls notFound().
 *
 * A Server Component: it awaits the params promise and reads the post data on
 * the server. The await sits at the top of the page, which is fine here
 * because loading.tsx in this folder wraps the whole page in <Suspense>: the
 * App Shell for unlisted slugs is the layouts plus that fallback.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Boundary } from "@/components/lesson/boundary";
import { Code } from "@/components/lesson/code";
import { Badge } from "@/components/ui/badge";
import { BackLink } from "../../_components/back-link";
import { ArmFailureButton } from "../../_demos/arm-failure-button";
import { getPost } from "../../_lib/posts";
import { prerenderedSlugs, type Post } from "../../_lib/posts-data";

// Static metadata: every post shares one title. A per-post title would need
// generateMetadata, which this lab leaves out to keep the route simple.
export const metadata: Metadata = {
  title: "Routing lab post",
  description: "A post from the routing lab: a dynamic segment rendered from params.",
};

// Only these slugs are rendered by `next build`. Every other slug is rendered
// when it is requested. With Cache Components this must return at least one
// entry, or the build fails.
export function generateStaticParams() {
  return prerenderedSlugs().map((slug) => ({ slug }));
}

export default async function PostPage({ params }: PageProps<"/architecture/routing/posts/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound(); // renders ./not-found.tsx

  return (
    <Boundary kind="server" label="posts/[slug]/page.tsx (server)">
      <article className="grid gap-6">
        <BackLink href="/architecture/routing#dynamic-segments">Back to the dynamic segments lesson</BackLink>

        <header>
          <p className="font-mono text-sm text-ink-3">posts/[slug]/page.tsx</p>
          <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.6rem)] font-extrabold leading-tight tracking-[-0.02em] text-ink">
            {post.title}
          </h1>
          <p className="mt-3 max-w-[60ch] text-lg text-ink-2">{post.summary}</p>
        </header>

        <RenderFacts post={post} />

        <div className="prose-lesson">
          {post.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {post.demo === "fails-once" ? (
          <Boundary kind="client" label="<ArmFailureButton> (client)" className="max-w-[60ch]">
            <div className="grid gap-2 rounded-lg border border-rule bg-surface px-4 py-3">
              <p className="text-sm text-ink-2">
                Arm the post, then reload this page: the reload should fail and show error.tsx. Every visitor shares
                the switch, so if another request used it first, arm it again.
              </p>
              <ArmFailureButton />
            </div>
          </Boundary>
        ) : null}
      </article>
    </Boundary>
  );
}

const RENDERED: Record<Post["demo"], { badge: string; detail: string }> = {
  prerendered: {
    badge: "At build time",
    detail: "in production. In development every page renders on request.",
  },
  slow: {
    badge: "On request",
    detail: "after a two-second wait for data, behind loading.tsx.",
  },
  "fails-once": {
    badge: "On request",
    detail: "No armed failure was waiting on the server that handled this request, so it succeeded.",
  },
};

/** How this page reached you, so each post explains its own route. */
function RenderFacts({ post }: { post: Post }) {
  const rendered = RENDERED[post.demo];

  return (
    <dl className="grid max-w-[60ch] gap-x-6 gap-y-2 rounded-lg border border-rule bg-surface px-4 py-3 text-sm sm:grid-cols-[auto_1fr]">
      <dt className="font-semibold text-ink">params.slug</dt>
      <dd className="min-w-0 break-all">
        <Code>{post.slug}</Code>
      </dd>

      <dt className="font-semibold text-ink">In generateStaticParams</dt>
      <dd>{post.demo === "prerendered" ? "Yes" : "No"}</dd>

      <dt className="font-semibold text-ink">Rendered</dt>
      <dd className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Badge tone="server">{rendered.badge}</Badge>
        <span className="text-ink-2">{rendered.detail}</span>
      </dd>
    </dl>
  );
}
