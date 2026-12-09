import type { UserId } from "../_lib/users";
import { getUser } from "../_lib/users-server";
import { ProfileCard } from "./profile-card";

/**
 * Async Server Component for /effects#data-fetching: the alternative to
 * fetching in an effect.
 *
 * It awaits its data while it renders on the server. There is no effect, no
 * loading flag and no ignore flag, and none of this code ships to the
 * browser: the HTML response carries the finished card. The page wraps it in
 * <Suspense>, so the fallback ships in the prerendered shell and the card
 * streams in at request time.
 */
export async function ServerProfile({ userId }: { userId: UserId }) {
  const user = await getUser(userId);
  return <ProfileCard user={user} />;
}
