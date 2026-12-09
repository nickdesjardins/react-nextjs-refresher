"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { createEventLogStore, EventLog } from "@/components/demo/event-log";
import { Switch } from "@/components/ui/switch";
import { createChatServer, ROOMS, type RoomId } from "../_lib/chat-connection";

/**
 * Live demo for /effects#synchronizing.
 *
 * Client Component: effects only run in the browser.
 *
 * <ChatRoom> has one effect that keeps it connected to the selected room:
 * the setup connects and the cleanup disconnects. React runs the cleanup
 * and the setup again when `roomId` changes, the cleanup when the room
 * unmounts, and (in this app) both when Activity hides and shows the page.
 */

// The chat server is an external system. It lives at module level, outside
// React, like a real connection library would, so it is not a dependency
// of the effect: only `roomId` is.
const connectionLog = createEventLogStore();
const chatServer = createChatServer({ log: connectionLog.log });

/** Clears the log between tests. Connections close themselves on unmount. */
export function resetChatRoomDemo() {
  connectionLog.clear();
}

export function ChatRoomDemo() {
  const roomFieldId = useId();
  const [roomId, setRoomId] = useState<RoomId>("general");
  const [showRoom, setShowRoom] = useState(true);
  const openConnections = useSyncExternalStore(chatServer.subscribe, chatServer.getOpenConnections, () => 0);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="grid gap-1.5">
          <label htmlFor={roomFieldId} className="text-sm font-semibold text-ink">
            Room
          </label>
          <select
            id={roomFieldId}
            value={roomId}
            onChange={(event) => setRoomId(event.target.value as RoomId)}
            className="h-10 rounded-md border border-rule-strong bg-surface px-3 text-ink"
          >
            {ROOMS.map((room) => (
              <option key={room} value={room}>
                {room}
              </option>
            ))}
          </select>
        </div>
        <Switch
          checked={showRoom}
          onChange={(event) => setShowRoom(event.target.checked)}
          label="Show the chat room"
          className="h-10"
        />
        <p className="flex h-10 items-center gap-2 text-sm text-ink-2">
          Open connections:
          <output aria-label="Open connections" className="font-mono text-base font-bold tabular-nums text-ink">
            {openConnections}
          </output>
        </p>
      </div>

      <div className="rounded-lg border border-rule bg-paper px-4 py-3 text-ink">
        {showRoom ? (
          <ChatRoom roomId={roomId} />
        ) : (
          <p className="text-ink-3">The chat room is unmounted.</p>
        )}
      </div>

      <EventLog store={connectionLog} title="Connection log" />

      <p className="text-sm text-ink-3">
        In development, Strict Mode checks each effect’s cleanup: when a component mounts, it runs setup, cleanup, then
        setup again, so the log opens with a connect, a disconnect and a second connect. It repeats that check each
        time you come back to this page. A production build connects once.
      </p>
    </div>
  );
}

function ChatRoom({ roomId }: { roomId: RoomId }) {
  useEffect(() => {
    const connection = chatServer.createConnection(roomId);
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);

  return <p>Welcome to the “{roomId}” room.</p>;
}
