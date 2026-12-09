/**
 * not-found.tsx for /architecture/routing/posts/[slug].
 *
 * Rendered when page.tsx calls notFound(): Next.js stops rendering the page
 * and shows the closest not-found.tsx instead (this one, then the parents',
 * then the root app/not-found.tsx).
 *
 * A Server Component with no props: it can't see which slug was missing.
 * Next.js ships it with every route in this segment, so it stays small and
 * deterministic. Its only client code is the <Link> inside BackLink.
 */
import { Boundary } from "@/components/lesson/boundary";
import { Code } from "@/components/lesson/code";
import { BackLink } from "../../_components/back-link";

export default function PostNotFound() {
  return (
    <Boundary kind="server" label="posts/[slug]/not-found.tsx (server)">
      <div className="grid gap-6">
        <BackLink href="/architecture/routing#loading-and-errors">Back to the loading and errors lesson</BackLink>

        <header>
          <p className="font-mono text-sm text-ink-3">posts/[slug]/not-found.tsx</p>
          <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.6rem)] font-extrabold leading-tight tracking-[-0.02em] text-ink">
            There is no post at this address
          </h1>
        </header>

        <div className="prose-lesson">
          <p>
            The page looked up the slug from the URL, found no post and called <Code>notFound()</Code>. Next.js stopped
            rendering the page and showed this file, the closest <Code>not-found.tsx</Code>, inside the same layouts.
          </p>
          <p>
            The HTTP status depends on timing, because starting the response fixes it. In development, and on the
            first request for an address in this app’s production build, Next.js sends the shell with a 200 before the
            page calls <Code>notFound()</Code>, so the status stays 200. In production, Next.js then renders the
            address again in the background, where <Code>notFound()</Code> runs before any response starts, so later
            requests get a 404. Either way Next.js adds a <Code>noindex</Code> robots tag, which keeps the page out of
            search results.
          </p>
        </div>
      </div>
    </Boundary>
  );
}
