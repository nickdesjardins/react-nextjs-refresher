/**
 * Server-side user reads for /effects#data-fetching.
 *
 * `server-only` makes importing this module from a Client Component a build
 * error. The delay stands in for a database query.
 */
import "server-only";
import { io } from "next/cache";
import { sleep } from "@/lib/sleep";
import { USERS, type User, type UserId } from "./users";

/** Reads a user at request time, on the server. */
export async function getUser(id: UserId): Promise<User> {
  // Request-time data: io() keeps everything after it out of the
  // prerendered shell, so the <Suspense> fallback ships there instead.
  await io();
  await sleep(700);
  return USERS[id];
}
