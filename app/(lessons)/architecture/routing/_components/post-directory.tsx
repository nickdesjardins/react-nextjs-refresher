import Link from "next/link";
import { CodeBlock } from "@/components/lesson/code-block";
import { listPosts, MISSING_SLUG, postHref, prerenderedSlugs, type PostDemo } from "../_lib/posts-data";

type Row = { slug: string; title: string; demo: PostDemo | "missing" };

const LISTED: Record<Row["demo"], string> = {
  prerendered: "Yes",
  slow: "No",
  "fails-once": "No",
  missing: "No",
};

const OUTCOME: Record<Row["demo"], string> = {
  prerendered: "Rendered by next build. The post appears straight away.",
  slow: "Rendered on request. loading.tsx shows for about two seconds, then the post streams in.",
  "fails-once": "Rendered on request. The first request after the post is armed throws, and error.tsx takes over.",
  missing: "No post has this slug. The page calls notFound(), and not-found.tsx renders.",
};

/**
 * Demo for the dynamic-segments lesson: every address the posts/[slug]
 * route can receive, with what happens to each.
 *
 * A Server Component: it reads the post list from _lib on the server, the
 * same data generateStaticParams uses, so the table can't drift from the route.
 */
export function PostDirectory() {
  const rows: Row[] = [
    ...listPosts().map((post) => ({ slug: post.slug, title: post.title, demo: post.demo })),
    { slug: MISSING_SLUG, title: "A slug with no post", demo: "missing" },
  ];
  const staticParams = prerenderedSlugs().map((slug) => ({ slug }));

  return (
    <div className="grid gap-5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">Addresses handled by the posts/[slug] route</caption>
          <thead>
            <tr className="border-b border-rule text-ink-3">
              <th scope="col" className="py-2 pr-4 font-semibold">
                Address
              </th>
              <th scope="col" className="py-2 pr-4 font-semibold">
                In generateStaticParams
              </th>
              <th scope="col" className="py-2 font-semibold">
                What you’ll see
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug} className="border-b border-rule last:border-b-0">
                <th scope="row" className="py-2.5 pr-4 align-top font-normal">
                  {/* Listed posts prefetch the whole page in production; the rest use the default App Shell prefetch. */}
                  <Link
                    href={postHref(row.slug)}
                    prefetch={row.demo === "prerendered" ? true : undefined}
                    className="font-semibold text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
                  >
                    {row.title}
                  </Link>
                  <span className="mt-0.5 block break-all font-mono text-xs text-ink-3">posts/{row.slug}</span>
                </th>
                <td className="py-2.5 pr-4 align-top text-ink">{LISTED[row.demo]}</td>
                <td className="py-2.5 align-top text-ink-2">{OUTCOME[row.demo]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CodeBlock
        title="What generateStaticParams() returns"
        lang="json"
        code={JSON.stringify(staticParams, null, 2)}
      />
    </div>
  );
}
