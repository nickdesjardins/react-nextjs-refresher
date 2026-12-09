/**
 * The routing lab's posts as plain data, plus pure helpers.
 *
 * This module uses no Next.js APIs, so tests and Server Components can both
 * import it. The server-only accessor that adds caching and the demo
 * behaviors (a slow post, a flaky post) lives in ./posts.ts.
 */

/**
 * How each post behaves in the lab:
 * - "prerendered": listed by generateStaticParams, so `next build` renders it ahead of time
 * - "slow":        not listed; its data source waits on every request, so loading.tsx shows
 * - "fails-once":  not listed; the first request after the post is armed throws, so error.tsx shows
 */
export type PostDemo = "prerendered" | "slow" | "fails-once";

export type Post = {
  slug: string;
  title: string;
  summary: string;
  paragraphs: string[];
  demo: PostDemo;
};

export const POSTS_BASE_PATH = "/architecture/routing/posts";

/** A slug that no post uses: requesting it makes page.tsx call notFound(). */
export const MISSING_SLUG = "no-such-post";

/** How long the slow post's data source waits, in milliseconds. */
export const SLOW_POST_DELAY_MS = 2000;

const POSTS: readonly Post[] = [
  {
    slug: "folders-become-urls",
    title: "How a folder becomes a URL",
    summary: "A dynamic segment captures one part of the path and hands it to the page.",
    demo: "prerendered",
    paragraphs: [
      "This page lives in a folder named [slug]. The square brackets make that segment dynamic: whatever appears in that position of the URL arrives in the page as params.slug.",
      "The other folders on the way are ordinary. The route group (lessons) is left out of the URL, and private folders such as _lib are invisible to the router, which is why the post data can sit next to the routes that use it.",
      "generateStaticParams lists this slug, so next build rendered this page ahead of time. In production a direct load returns complete HTML, and the lesson’s link to this post prefetches the whole page, so a click opens it without a loading state.",
    ],
  },
  {
    slug: "params-is-a-promise",
    title: "Why params is a promise",
    summary: "A promise lets Next.js render the parts of a route that don’t depend on the URL.",
    demo: "prerendered",
    paragraphs: [
      "The page receives params as a promise and reads it with await. Synchronous access, still tolerated in Next.js 15, was removed in Next.js 16.",
      "The promise is what makes a shared shell possible. During next build, Next.js also renders this route once without any slug, and the await on params suspends there. Everything that rendered before that point, here the layouts and the loading.tsx fallback, becomes the App Shell that every unlisted slug starts from.",
      "This slug is one of the two that generateStaticParams returns, so its own render also happened at build time.",
    ],
  },
  {
    slug: "rendered-on-request",
    title: "Rendered on request",
    summary: "An unlisted slug is rendered when someone asks for it, behind loading.tsx.",
    demo: "slow",
    paragraphs: [
      "generateStaticParams doesn’t list this slug, so next build never rendered this page. The server renders it when a request arrives.",
      "Its data source waits two seconds on every request, so you can watch the hand-off: Next.js sends the loading.tsx fallback first, then streams this content into its place.",
      "An unlisted post whose data is cached would be rendered once and stored, so later visitors would get the complete page. This one reads uncached data, so every visit renders it again.",
    ],
  },
  {
    slug: "fails-once",
    title: "A post that fails once",
    summary: "The first request after the post is armed throws, so you can watch error.tsx recover.",
    demo: "fails-once",
    paragraphs: [
      "This post can be armed to fail. The next request for it throws an error before the page can render and disarms it, so the request after that usually succeeds. The post starts armed whenever a server process starts.",
      "When the page throws, the closest error.tsx takes its place. Its Try again button calls retry(), which asks the server for a fresh render instead of re-rendering the payload that already failed. The fresh render usually finds the post disarmed and succeeds.",
      "The switch lives in the server’s memory, and every visitor shares it. Restarting the server arms the post again, and on serverless hosting each instance has its own switch.",
    ],
  },
];

/** All posts in display order. Returns copies, so callers can't change the source data. */
export function listPosts(): Post[] {
  return POSTS.map((post) => ({ ...post, paragraphs: [...post.paragraphs] }));
}

/** The post with this slug, or null when there is none. */
export function findPost(slug: string): Post | null {
  const post = POSTS.find((candidate) => candidate.slug === slug);
  return post ? { ...post, paragraphs: [...post.paragraphs] } : null;
}

/** The slugs that generateStaticParams returns: only these are rendered at build time. */
export function prerenderedSlugs(): string[] {
  return POSTS.filter((post) => post.demo === "prerendered").map((post) => post.slug);
}

export function postHref(slug: string): string {
  return `${POSTS_BASE_PATH}/${slug}`;
}

/** A one-shot failure: while armed, the next request that checks it fails. */
export type FailureSwitch = { armed: boolean };

/**
 * Returns true, and disarms the switch, when it is armed. Only the first
 * request after arming fails, however many requests follow.
 */
export function takeFailure(failure: FailureSwitch): boolean {
  if (!failure.armed) return false;
  failure.armed = false;
  return true;
}
