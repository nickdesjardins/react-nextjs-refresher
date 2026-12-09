/**
 * A fake chat server: the "external system" for /effects#synchronizing and
 * /effects#use-effect-event.
 *
 * Plain TypeScript, no React. A real chat library would open a WebSocket;
 * this one waits `latencyMs` and reports what happens through `log`. It also
 * counts open connections and exposes that count as a tiny external store
 * (subscribe + getOpenConnections), so a demo can prove that every connect
 * is matched by a disconnect.
 */
import type { LogTone } from "@/components/demo/event-log";

export const ROOMS = ["general", "travel", "music"] as const;
export type RoomId = (typeof ROOMS)[number];

export type ChatLog = (message: string, tone?: LogTone) => void;

export type ChatConnection = {
  /** Registers the callback that runs once the connection is established. */
  onConnected: (handler: () => void) => void;
  connect: () => void;
  disconnect: () => void;
};

export type ChatServer = {
  createConnection: (roomId: string) => ChatConnection;
  subscribe: (listener: () => void) => () => void;
  /** Connections that are connecting or connected. */
  getOpenConnections: () => number;
};

type Status = "idle" | "connecting" | "connected" | "closed";

export function createChatServer({ log, latencyMs = 600 }: { log: ChatLog; latencyMs?: number }): ChatServer {
  let open = 0;
  const listeners = new Set<() => void>();
  const setOpen = (next: number) => {
    open = next;
    listeners.forEach((listener) => listener());
  };

  return {
    createConnection(roomId) {
      let status: Status = "idle";
      let timer: ReturnType<typeof setTimeout> | undefined;
      let connectedHandler: (() => void) | undefined;

      return {
        onConnected(handler) {
          connectedHandler = handler;
        },
        connect() {
          // A connection object is single-use, like a WebSocket: reconnecting
          // means creating a new one. Throwing makes a double connect visible.
          if (status !== "idle") throw new Error(`This connection to "${roomId}" was already used.`);
          status = "connecting";
          setOpen(open + 1);
          log(`Connecting to “${roomId}”…`, "mount");
          timer = setTimeout(() => {
            status = "connected";
            log(`Connected to “${roomId}”`, "success");
            connectedHandler?.();
          }, latencyMs);
        },
        disconnect() {
          if (status !== "connecting" && status !== "connected") return;
          clearTimeout(timer);
          const wasConnecting = status === "connecting";
          status = "closed";
          setOpen(open - 1);
          log(
            wasConnecting
              ? `Disconnected from “${roomId}” before it finished connecting`
              : `Disconnected from “${roomId}”`,
            "cleanup",
          );
        },
      };
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getOpenConnections: () => open,
  };
}
