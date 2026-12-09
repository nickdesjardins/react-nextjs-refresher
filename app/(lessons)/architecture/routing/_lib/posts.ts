/**
 * Server-only access to the routing lab's posts.
 *
 * - readPost() is cached with "use cache", so a post whose slug is known at
 *   build time is rendered into complete HTML by `next build`.
 * - getPost() adds the two demo behaviors after `await io()`, which marks
 *   the rest of the function as request-time work. Neither behavior can run
 *   while the build prerenders a page, so the build never waits on the slow
 *   post and never fails on the one that throws.
 *
 * `import "server-only"` makes importing this file from a Client Component a
 * build error.
 */
import "server-only";
import { cacheLife, cacheTag, io } from "next/cache";
import { sleep } from "@/lib/sleep";
import { findPost, SLOW_POST_DELAY_MS, takeFailure, type FailureSwitch, type Post } from "./posts-data";

// The fails-once post's switch. It lives on globalThis so a hot reload in
// development keeps it, and it starts armed: the first request after the
// server starts fails. Restarting the server arms it again.
const store = globalThis as typeof globalThis & { __routingLabFailure?: FailureSwitch };
const failure = (store.__routingLabFailure ??= { armed: true });

async function readPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("max");
  cacheTag("routing:posts");
  return findPost(slug);
}

/** Returns the post, or null when the slug matches none. The page turns null into notFound(). */
export async function getPost(slug: string): Promise<Post | null> {
  const post = await readPost(slug);
  if (!post) return null;

  if (post.demo === "slow") {
    await io(); // request time only: everything below is left out of prerendering
    await sleep(SLOW_POST_DELAY_MS); // a slow, uncached data source
  }

  if (post.demo === "fails-once") {
    await io();
    if (takeFailure(failure)) {
      throw new Error("The post was armed to fail, so this request threw. The next request will succeed.");
    }
  }

  return post;
}

/** Arms the fails-once post: the next request for it throws. Called by a Server Action. */
export function armFailingPost(): void {
  failure.armed = true;
}
