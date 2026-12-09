import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { effectsModule, getPage, lessonProps } from "@/lib/modules";
import { ChatNotificationsDemo } from "../_demos/chat-notifications";

const page = getPage(effectsModule, "/effects");

// Then: a ref that an extra effect keeps up to date, read late by the real effect.
const THEN_LATEST_REF = `
  function ChatRoom({ roomId, theme }) {
    const themeRef = useRef(theme);

    useEffect(() => {
      themeRef.current = theme; // the latest theme, without reconnecting
    });

    useEffect(() => {
      const connection = createConnection(roomId);
      connection.on("connected", () => {
        showNotification("Connected", themeRef.current);
      });
      connection.connect();
      return () => connection.disconnect();
    }, [roomId]);
    // ...
  }
`;

// Now: trimmed from ../_demos/chat-notifications.tsx.
const NOW_EFFECT_EVENT = `
  function RoomWithEffectEvent({ roomId, theme }: RoomProps) {
    // Not reactive: it reads the latest \`theme\` whenever the effect calls it.
    const onConnected = useEffectEvent((connectedRoom: RoomId) => {
      showNotification(effectEventLog, \`Connected to “\${connectedRoom}”\`, theme);
    });

    useEffect(() => {
      const connection = effectEventServer.createConnection(roomId);
      connection.onConnected(() => onConnected(roomId));
      connection.connect();
      return () => connection.disconnect();
    }, [roomId]); // Effect Events are never dependencies.
    // ...
  }
`;

/**
 * Lesson: useEffectEvent separates the part of an effect that reads values
 * (non-reactive) from the part that synchronizes (reactive).
 */
export function UseEffectEventLesson() {
  return (
    <Lesson {...lessonProps(page, "use-effect-event")}>
      <Prose>
        <p>
          Sometimes an effect needs to read a value without reacting to it. The rooms below show a notification when
          they connect, in the current notification theme. Read <Code>theme</Code> inside the effect and the linter
          asks you to list it as a dependency. Then every theme change disconnects and reconnects the room, though the
          connection never used the theme. Only the notification did.
        </p>
        <p>
          <Code>useEffectEvent</Code> pulls that part out. Wrap the non-reactive logic in it and call the function it
          returns from inside the effect. When it runs, it sees the latest props and state, and it is not a
          dependency: the linter doesn’t ask for it, and warns if you list it.
        </p>
        <p>
          The rules are strict. Call an Effect Event only from inside effects, or from other Effect Events, in the same
          component: never during render, never from a click handler, and never passed to another component. Its
          identity changes on every render, by design. And it’s not a way to silence the linter: if the effect should
          restart when a value changes, that value is a dependency.
        </p>
      </Prose>

      <Demo
        title="A notification theme that doesn’t reconnect"
        kind="client"
        file={["app/(lessons)/effects/_demos/chat-notifications.tsx", "app/(lessons)/effects/_lib/chat-connection.ts"]}
        instructions="Change the notification theme and compare the two logs. Then change the room and read the newest notification in each log."
      >
        <ChatNotificationsDemo />
      </Demo>

      <KeyPoints>
        <li>
          A theme change disconnects and reconnects the room that lists <Code>theme</Code> as a dependency. The log
          with an Effect Event doesn’t change.
        </li>
        <li>
          After a theme change, a room change reconnects both rooms, and the Effect Event’s notification uses the new
          theme: it read the latest value when it ran.
        </li>
        <li>
          <Code>roomId</Code> is still a dependency of both effects: the connection really depends on it.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A latest-value ref then, an Effect Event now"
        then={{ label: "A ref updated by an extra effect", code: THEN_LATEST_REF }}
        now={{ label: "useEffectEvent", code: NOW_EFFECT_EVENT, note: "Trimmed from the demo above." }}
      >
        <p>
          The ref works, and you’ll still meet it in older code. But the intent hides in plumbing: a second effect to
          keep the ref fresh, and a <Code>.current</Code> read that the linter can’t check. Some older code wrote the ref
          during render instead, which the React Compiler lint rules in this project reject (“Cannot access refs during
          render”).
        </p>
        <p>
          <Code>useEffectEvent</Code> arrived in React 19.2. It names the pattern, so the reader sees which part of the
          effect reacts and which part only reads, and the lint rules check that you call it only from effects.
        </p>
      </ThenVsNow>

      <Callout tone="tip" title="Pass the reactive value as an argument">
        <p>
          The demo calls <Code>onConnected(roomId)</Code> rather than reading <Code>roomId</Code> inside the Effect
          Event. The effect decides which room connected, and the Effect Event only adds the theme. For the closure side
          of the same problem, see <a href="/hooks#stale-closures">the stale closures lesson</a>.
        </p>
      </Callout>
    </Lesson>
  );
}
