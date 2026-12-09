/**
 * Server Components for /architecture#dynamic-and-advanced: the shape the
 * Next.js docs give a dynamic page under Cache Components, run here without
 * owning a route.
 *
 * A [slug] page receives `params` as a Promise. The page itself stays
 * synchronous and hands the promise to the one component that needs the
 * value, inside <Suspense>. Without generateStaticParams, params is
 * request-time data, so only that component waits and the rest of the page
 * can be prerendered.
 *
 * PostParams uses the global PageProps helper for a real route in this app,
 * so tsc checks this shape against the types next dev and next typegen
 * generate. No "use client": this never reaches the browser.
 */
import { Suspense } from "react";

type PostParams = PageProps<"/architecture/routing/posts/[slug]">["params"];

export function ParamsPreview({ params }: { params: PostParams }) {
  return (
    <Suspense fallback={<p className="text-ink-3">Waiting for params…</p>}>
      <PostHeading params={params} />
    </Suspense>
  );
}

async function PostHeading({ params }: { params: PostParams }) {
  const { slug } = await params;
  return (
    <p className="text-ink">
      PostHeading awaited params and received the slug <code className="inline-code">{slug}</code>.
    </p>
  );
}
