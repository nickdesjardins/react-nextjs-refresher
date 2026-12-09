import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cx } from "@/lib/cx";
import { ArmFailureButton } from "../_demos/arm-failure-button";
import { MISSING_SLUG, postHref } from "../_lib/posts-data";

type Layer = {
  /** The file or files this layer comes from. */
  file: string;
  kind: "server" | "client";
  /** What the layer amounts to in the tree Next.js renders (simplified). */
  renders: string;
  /** What the layer does for a post. */
  job: string;
  /** A post that makes this layer the one you see. `prefetch` is passed to <Link>. */
  trigger?: { href: string; label: string; prefetch?: true };
  /** Shows the button that arms the failing post again. */
  rearm?: true;
};

// Outermost first: the order Next.js nests a segment's special files in.
const LAYERS: readonly Layer[] = [
  {
    file: "app/layout.tsx and app/(lessons)/layout.tsx",
    kind: "server",
    renders: "<RootLayout> and <LessonsLayout>",
    job: "The header and the sidebar. They sit above every boundary in this segment, so they stay on screen whatever the post does.",
  },
  {
    file: "posts/[slug]/error.tsx",
    kind: "client",
    renders: "<ErrorBoundary fallback={<PostError />}>",
    job: "Catches an error thrown by anything inside it and renders in its place.",
    trigger: { href: postHref("fails-once"), label: "Open the post that fails once" },
    rearm: true,
  },
  {
    file: "posts/[slug]/loading.tsx",
    kind: "server",
    renders: "<Suspense fallback={<Loading />}>",
    job: "Shows while anything inside it is still waiting.",
    trigger: { href: postHref("rendered-on-request"), label: "Open the slow post" },
  },
  {
    file: "posts/[slug]/not-found.tsx",
    kind: "server",
    renders: "<NotFoundBoundary fallback={<PostNotFound />}>",
    job: "Renders when anything inside it calls notFound().",
    trigger: { href: postHref(MISSING_SLUG), label: "Open a slug with no post" },
  },
  {
    file: "posts/[slug]/page.tsx",
    kind: "server",
    renders: "<PostPage params={params} />",
    job: "Awaits params and reads the post. It may wait, throw or call notFound(), and a layer above it handles each case.",
    // A listed post: prefetch={true} loads the whole page in production, not only the App Shell.
    trigger: { href: postHref("folders-become-urls"), label: "Open a post that renders normally", prefetch: true },
  },
];

/**
 * Diagram for the loading-and-errors lesson: the special files of
 * posts/[slug] drawn as the nested boundaries Next.js turns them into, each
 * with a link to the post that makes it show.
 *
 * A Server Component. Apart from its links, the only client code is
 * <ArmFailureButton>, a small island inside the error.tsx layer.
 */
export function SegmentNesting() {
  // Build the nesting from the inside out: each layer wraps the ones after it.
  const tree = LAYERS.reduceRight<ReactNode>((inner, layer) => <LayerBox layer={layer}>{inner}</LayerBox>, null);

  return (
    <figure className="grid gap-3">
      <figcaption className="text-sm text-ink-2">
        The layouts above <span className="font-mono text-ink">posts/[slug]</span> and its special files, outermost
        first. The order is exact; the component names are simplified.
      </figcaption>
      <ul>{tree}</ul>
    </figure>
  );
}

function LayerBox({ layer, children }: { layer: Layer; children: ReactNode }) {
  return (
    <li
      className={cx(
        "min-w-0 rounded-lg border border-l-4 border-rule bg-surface px-3 py-3 sm:px-4",
        layer.kind === "client" ? "border-l-client" : "border-l-server",
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="break-all font-mono text-sm font-semibold text-ink">{layer.file}</span>
        <Badge tone={layer.kind}>{layer.kind === "client" ? "Client Component" : "Server Component"}</Badge>
      </div>
      <p className="mt-1 break-words font-mono text-xs text-ink-3">{layer.renders}</p>
      <p className="mt-2 max-w-[60ch] text-sm text-ink-2">{layer.job}</p>

      {layer.trigger ? (
        <p className="mt-2 text-sm">
          <Link
            href={layer.trigger.href}
            prefetch={layer.trigger.prefetch}
            className="font-semibold text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
          >
            {layer.trigger.label}
          </Link>
        </p>
      ) : null}

      {layer.rearm ? (
        <div className="mt-2 grid gap-1.5">
          <p className="text-sm text-ink-3">
            The post starts armed whenever a server process starts, and every visitor shares the switch. To see the
            failure, arm it first:
          </p>
          <ArmFailureButton />
        </div>
      ) : null}

      {children ? <ul className="mt-3">{children}</ul> : null}
    </li>
  );
}
