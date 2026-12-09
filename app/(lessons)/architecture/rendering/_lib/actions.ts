"use server";

/**
 * Server Actions for /architecture/rendering.
 *
 * "use server" at the top marks every export as a Server Function: the client
 * receives a reference it can call, and the code runs only on the server.
 * A file like this may export async functions only.
 *
 * Server Functions are reachable with a direct POST request, not only through
 * this page's buttons, so a real action checks who is calling and validates
 * its input. These two take no input and change nothing but a timestamp.
 */
import { updateTag } from "next/cache";
import { SNAPSHOT_TAG, type PingResult } from "./rendering-types";

/**
 * Lesson 2 (the-boundary): passed from a Server Component to a Client
 * Component as the `pingAction` prop, where useActionState calls it.
 * React also passes the previous state and the form data; this action needs
 * neither, so it declares no parameters.
 */
export async function pingServer(): Promise<PingResult> {
  return { nodeVersion: process.version, ranAt: new Date().toISOString() };
}

/**
 * Lesson 5 (caching): expires every cache entry tagged SNAPSHOT_TAG.
 * updateTag() works only in Server Actions. Next.js then re-renders the
 * current route and sends the new UI in this action's response, so the
 * client needs no router.refresh().
 */
export async function expireSnapshot(): Promise<void> {
  updateTag(SNAPSHOT_TAG);
}
