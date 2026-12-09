"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createEventLogStore, EventLog } from "@/components/demo/event-log";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { ProfileCard } from "../_components/profile-card";
import { createUserApi, USER_IDS, USERS, type User, type UserApi, type UserId } from "../_lib/users";

/**
 * Live demo for /effects#data-fetching.
 *
 * Client Component: this is the browser-side, effect-based way to fetch.
 * Both panels fetch the picked user in an effect. They differ by one thing:
 * - <ProfileWithoutCleanup> stores every response that arrives
 * - <ProfileWithIgnoreFlag> drops responses for a user you no longer want
 *
 * The fake network answers in a fixed, out-of-order time per user (Ada is
 * slowest), so picking Ada and then Grace always produces the race.
 */

// One fake network and log per panel, at module level (outside React), so
// neither is an effect dependency: the effects depend on `userId` only.
const noCleanupLog = createEventLogStore();
const noCleanupApi = createUserApi({ log: noCleanupLog.log });
const ignoreFlagLog = createEventLogStore();
const ignoreFlagApi = createUserApi({ log: ignoreFlagLog.log });

/** Clears both logs between tests. */
export function resetUserRaceDemo() {
  noCleanupLog.clear();
  ignoreFlagLog.clear();
}

export function UserRaceDemo() {
  const noCleanupHeadingId = useId();
  const ignoreFlagHeadingId = useId();
  const [userId, setUserId] = useState<UserId | null>(null);
  const secondPick = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // A pending second pick is a timer: clear it if the demo unmounts or the
  // page is hidden.
  useEffect(() => () => clearTimeout(secondPick.current), []);

  function pickTwoQuickly() {
    clearTimeout(secondPick.current);
    // Two separate renders: a slow user that isn't already picked, then
    // Grace, the fastest, 150 ms later.
    setUserId(userId === "ada" ? "alan" : "ada");
    secondPick.current = setTimeout(() => setUserId("grace"), 150);
  }

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Pick a user" className="flex flex-wrap gap-2">
          {USER_IDS.map((id) => (
            <Button
              key={id}
              aria-pressed={userId === id}
              onClick={() => setUserId(id)}
              className="aria-pressed:border-ink aria-pressed:bg-sunken"
            >
              {USERS[id].name}
            </Button>
          ))}
        </div>
        <Button variant="primary" onClick={pickTwoQuickly}>
          Pick two users quickly
        </Button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section aria-labelledby={noCleanupHeadingId} className="grid content-start gap-3">
          <h4 id={noCleanupHeadingId} className="font-bold text-ink">
            Without cleanup
          </h4>
          <ProfileWithoutCleanup userId={userId} />
          <EventLog store={noCleanupLog} title="Requests without cleanup" />
        </section>
        <section aria-labelledby={ignoreFlagHeadingId} className="grid content-start gap-3">
          <h4 id={ignoreFlagHeadingId} className="font-bold text-ink">
            With an ignore flag
          </h4>
          <ProfileWithIgnoreFlag userId={userId} />
          <EventLog store={ignoreFlagLog} title="Requests with an ignore flag" />
        </section>
      </div>

      <p className="text-sm text-ink-3">
        Effects fetch again whenever they run again: after you come back to this page, and in development when Strict
        Mode repeats an effect’s setup and cleanup. Each extra run adds a request to these logs.
      </p>
    </div>
  );
}

function ProfileWithoutCleanup({ userId }: { userId: UserId | null }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (userId === null) return;
    noCleanupApi.fetchUser(userId).then((result) => {
      // Whatever arrives last wins, even a user you picked earlier.
      noCleanupLog.log(`${result.name} arrived: shown`, "success");
      setUser(result);
    });
  }, [userId]);

  return <ProfileStatus api={noCleanupApi} user={user} userId={userId} />;
}

function ProfileWithIgnoreFlag({ userId }: { userId: UserId | null }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (userId === null) return;
    let ignore = false;
    ignoreFlagApi.fetchUser(userId).then((result) => {
      if (ignore) {
        // This run was cleaned up: a newer pick, a hidden page or Strict Mode
        // replaced it.
        ignoreFlagLog.log(`${result.name} arrived after its effect was cleaned up: ignored`, "cleanup");
        return;
      }
      ignoreFlagLog.log(`${result.name} arrived: shown`, "success");
      setUser(result);
    });
    return () => {
      ignore = true;
    };
  }, [userId]);

  return <ProfileStatus api={ignoreFlagApi} user={user} userId={userId} />;
}

/** What a panel shows, and whether it matches the pick. Identical for both panels. */
function ProfileStatus({ api, user, userId }: { api: UserApi; user: User | null; userId: UserId | null }) {
  const pending = useSyncExternalStore(api.subscribe, api.getPendingCount, () => 0);

  return (
    <div className="grid gap-2">
      {user ? (
        <ProfileCard user={user} />
      ) : (
        <p className="rounded-lg border border-dashed border-rule px-4 py-3 text-sm text-ink-3">No profile yet.</p>
      )}
      <p role="status" className="flex min-h-7 flex-wrap items-center gap-2 text-sm text-ink-2">
        {pending > 0 ? (
          <Badge>
            <Spinner />
            {pending === 1 ? "1 request in flight" : `${pending} requests in flight`}
          </Badge>
        ) : userId === null ? (
          "Pick a user to load a profile."
        ) : user?.id === userId ? (
          <Badge tone="success">Shows your pick</Badge>
        ) : (
          <Badge tone="danger">Wrong user: you picked {USERS[userId].name}</Badge>
        )}
      </p>
    </div>
  );
}
