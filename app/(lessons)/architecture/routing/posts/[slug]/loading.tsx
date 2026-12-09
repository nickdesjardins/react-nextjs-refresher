/**
 * loading.tsx for /architecture/routing/posts/[slug].
 *
 * Next.js wraps this segment's page.tsx (and not-found.tsx) in
 * <Suspense fallback={<Loading />}>. While the page awaits params and its
 * data, this fallback is what you see. The build prerenders it as the App
 * Shell for slugs that generateStaticParams doesn't list.
 *
 * A Server Component with no props. It is part of the static shell, so it
 * must render the same output every time: no time, no randomness, no data.
 */
import { Boundary } from "@/components/lesson/boundary";
import { Spinner } from "@/components/ui/spinner";
import { BackLink } from "../../_components/back-link";

export default function Loading() {
  return (
    <Boundary kind="server" label="posts/[slug]/loading.tsx (server)">
      <div className="grid gap-6">
        <BackLink href="/architecture/routing#loading-and-errors">Back to the loading and errors lesson</BackLink>

        <header>
          <p className="font-mono text-sm text-ink-3">posts/[slug]/loading.tsx</p>
          <p role="status" className="mt-3 flex items-center gap-3 text-2xl font-bold text-ink">
            <Spinner />
            Loading the post
          </p>
        </header>

        <p className="max-w-[60ch] text-ink-2">
          This is the fallback from <span className="font-mono text-ink">loading.tsx</span>. Next.js sends it first
          and keeps it on screen until the page finishes rendering, then swaps the post in without a reload.
        </p>

        {/* A skeleton about the size of the post, so the swap doesn't shift the layout much. */}
        <div aria-hidden="true" className="grid max-w-[60ch] gap-3">
          <div className="h-9 w-3/4 rounded-md bg-sunken" />
          <div className="h-24 rounded-lg border border-rule bg-surface" />
          <div className="h-4 rounded bg-sunken" />
          <div className="h-4 w-11/12 rounded bg-sunken" />
          <div className="h-4 w-4/5 rounded bg-sunken" />
        </div>
      </div>
    </Boundary>
  );
}
