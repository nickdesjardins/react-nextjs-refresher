"use client";

import { useEffect, useEffectEvent, useId, useState } from "react";
import { createEventLogStore, EventLog, type EventLogStore } from "@/components/demo/event-log";
import { createChatServer, ROOMS, type RoomId } from "../_lib/chat-connection";

/**
 * Live demo for /effects#use-effect-event.
 *
 * Client Component: effects and Effect Events only run in the browser.
 *
 * Both rooms show a notification when they connect, in the current theme.
 * - <RoomWithThemeDependency> reads `theme` inside its effect, so `theme` is a
 *   dependency and every theme change reconnects.
 * - <RoomWithEffectEvent> reads `theme` inside an Effect Event, so only
 *   `roomId` is a dependency. The notification still sees the latest theme.
 */

type Theme = "light" | "dark";
type RoomProps = { roomId: RoomId; theme: Theme };

// One fake server and log per room, at module level (outside React), so the
// two logs never mix and neither server is an effect dependency.
const dependencyLog = createEventLogStore();
const dependencyServer = createChatServer({ log: dependencyLog.log });
const effectEventLog = createEventLogStore();
const effectEventServer = createChatServer({ log: effectEventLog.log });

/** Clears both logs between tests. Connections close themselves on unmount. */
export function resetChatNotificationsDemo() {
  dependencyLog.clear();
  effectEventLog.clear();
}

function showNotification(log: EventLogStore, message: string, theme: Theme) {
  log.log(`Notification in the ${theme} theme: ${message}`, "success");
}

export function ChatNotificationsDemo() {
  const roomFieldId = useId();
  const themeFieldId = useId();
  const dependencyHeadingId = useId();
  const effectEventHeadingId = useId();
  const [roomId, setRoomId] = useState<RoomId>("general");
  const [theme, setTheme] = useState<Theme>("light");

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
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
        <div className="grid gap-1.5">
          <label htmlFor={themeFieldId} className="text-sm font-semibold text-ink">
            Notification theme
          </label>
          <select
            id={themeFieldId}
            value={theme}
            onChange={(event) => setTheme(event.target.value as Theme)}
            className="h-10 rounded-md border border-rule-strong bg-surface px-3 text-ink"
          >
            <option value="light">light</option>
            <option value="dark">dark</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section aria-labelledby={dependencyHeadingId} className="grid content-start gap-3">
          <h4 id={dependencyHeadingId} className="font-bold text-ink">
            Theme in the dependency array
          </h4>
          <RoomWithThemeDependency roomId={roomId} theme={theme} />
          <EventLog store={dependencyLog} title="Log with theme as a dependency" />
        </section>
        <section aria-labelledby={effectEventHeadingId} className="grid content-start gap-3">
          <h4 id={effectEventHeadingId} className="font-bold text-ink">
            Theme read by useEffectEvent
          </h4>
          <RoomWithEffectEvent roomId={roomId} theme={theme} />
          <EventLog store={effectEventLog} title="Log with an Effect Event" />
        </section>
      </div>

      <p className="text-sm text-ink-3">
        In development, both logs open with a connect, a disconnect and a second connect: Strict Mode checking each
        effect’s cleanup when the rooms mount. A production build connects once.
      </p>
    </div>
  );
}

function RoomWithThemeDependency({ roomId, theme }: RoomProps) {
  useEffect(() => {
    const connection = dependencyServer.createConnection(roomId);
    // Reading `theme` here makes it a dependency: changing it reconnects.
    connection.onConnected(() => showNotification(dependencyLog, `Connected to “${roomId}”`, theme));
    connection.connect();
    return () => connection.disconnect();
  }, [roomId, theme]);

  return <EffectDeps>[roomId, theme]</EffectDeps>;
}

function RoomWithEffectEvent({ roomId, theme }: RoomProps) {
  // Not reactive: it reads the latest `theme` whenever the effect calls it.
  const onConnected = useEffectEvent((connectedRoom: RoomId) => {
    showNotification(effectEventLog, `Connected to “${connectedRoom}”`, theme);
  });

  useEffect(() => {
    const connection = effectEventServer.createConnection(roomId);
    connection.onConnected(() => onConnected(roomId));
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]); // Effect Events are never dependencies.

  return <EffectDeps>[roomId]</EffectDeps>;
}

function EffectDeps({ children }: { children: string }) {
  return (
    <p className="text-sm text-ink-2">
      Effect dependencies: <code className="inline-code">{children}</code>
    </p>
  );
}
