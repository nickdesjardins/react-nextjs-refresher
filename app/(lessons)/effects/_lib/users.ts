/**
 * Fake users and a fake network for /effects#data-fetching.
 *
 * Response times are fixed and deliberately out of order: Ada answers
 * slowest, Grace fastest. Pick Ada and then Grace quickly, and Grace's
 * response arrives first, then Ada's. That is the race the lesson is about,
 * made deterministic so it happens every time (and in tests).
 *
 * Plain module: the client demo and the server reader both import it.
 */
import type { LogTone } from "@/components/demo/event-log";

export type UserId = "ada" | "grace" | "alan";

export type User = { id: UserId; name: string; role: string; city: string };

export const USER_IDS: readonly UserId[] = ["ada", "grace", "alan"];

export const USERS: Record<UserId, User> = {
  ada: { id: "ada", name: "Ada Park", role: "Design systems lead", city: "Montréal" },
  grace: { id: "grace", name: "Grace Liu", role: "Platform engineer", city: "Singapore" },
  alan: { id: "alan", name: "Alan Reyes", role: "Data analyst", city: "Lisbon" },
};

/** How long the fake network takes to answer for each user. */
export const RESPONSE_MS: Record<UserId, number> = { ada: 2000, grace: 400, alan: 1100 };

export type UserApi = {
  fetchUser: (id: UserId) => Promise<User>;
  subscribe: (listener: () => void) => () => void;
  /** Requests sent and not answered yet. */
  getPendingCount: () => number;
};

/**
 * A fake HTTP client. It logs each request and counts pending ones, and it
 * exposes that count as an external store, so a demo can show requests
 * that are still on the wire. It never cancels anything: a response always
 * arrives, whether or not anyone still wants it.
 */
export function createUserApi({ log }: { log: (message: string, tone?: LogTone) => void }): UserApi {
  let pending = 0;
  const listeners = new Set<() => void>();
  const setPending = (next: number) => {
    pending = next;
    listeners.forEach((listener) => listener());
  };

  return {
    fetchUser(id) {
      setPending(pending + 1);
      log(`Requested ${USERS[id].name}, answers in ${RESPONSE_MS[id] / 1000} s`);
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(USERS[id]);
          setPending(pending - 1);
        }, RESPONSE_MS[id]);
      });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getPendingCount: () => pending,
  };
}
