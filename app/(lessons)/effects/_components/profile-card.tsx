import type { User } from "../_lib/users";

/**
 * A user's profile card for /effects#data-fetching.
 *
 * No "use client" and no hooks, so it renders wherever it is imported: on
 * the server inside <ServerProfile>, in the browser inside the race demo.
 */
export function ProfileCard({ user }: { user: User }) {
  return (
    <div className="rounded-lg border border-rule bg-paper px-4 py-3">
      <p className="font-bold text-ink">{user.name}</p>
      <p className="text-sm text-ink-2">
        {user.role}, {user.city}
      </p>
    </div>
  );
}
