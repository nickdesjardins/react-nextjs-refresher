import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { effectsModule, getPage, lessonProps } from "@/lib/modules";
import { ChatRoomDemo } from "../_demos/chat-room";

const page = getPage(effectsModule, "/effects");

// Then: one connection spread over three lifecycle methods.
const THEN_LIFECYCLES = `
  class ChatRoom extends React.Component {
    componentDidMount() {
      this.connection = createConnection(this.props.roomId);
      this.connection.connect();
    }

    componentDidUpdate(prevProps) {
      // Forget this method and the room stays connected to the old room.
      if (prevProps.roomId !== this.props.roomId) {
        this.connection.disconnect();
        this.connection = createConnection(this.props.roomId);
        this.connection.connect();
      }
    }

    componentWillUnmount() {
      this.connection.disconnect();
    }

    render() {
      return <p>Welcome to the {this.props.roomId} room.</p>;
    }
  }
`;

// Now: trimmed from ../_demos/chat-room.tsx.
const NOW_EFFECT = `
  function ChatRoom({ roomId }: { roomId: RoomId }) {
    useEffect(() => {
      const connection = chatServer.createConnection(roomId);
      connection.connect();
      return () => connection.disconnect();
    }, [roomId]);

    return <p>Welcome to the “{roomId}” room.</p>;
  }
`;

/**
 * Lesson: the legitimate use of an effect is keeping a component connected
 * to an external system, with a cleanup that undoes the setup.
 */
export function SynchronizingLesson() {
  return (
    <Lesson {...lessonProps(page, "synchronizing")}>
      <Prose>
        <p>
          This is the job effects exist for: keeping a component in sync with a system outside React while the
          component is on screen. A chat connection, a subscription, a timer, a widget from a non-React library. The
          setup starts the synchronization, and the function it returns stops it.
        </p>
        <p>
          Read an effect as a start and a stop, not as a lifecycle event. React starts it after the component commits
          and stops it when the component goes away. When a value in the dependency array changes, React stops the old
          synchronization and starts a new one: disconnect from the old room, connect to the new one. So the cleanup
          has to undo exactly what the setup did.
        </p>
        <p>
          In this app, two things stop and start effects more often than you might expect. In development, Strict
          Mode runs setup, cleanup, setup when a component mounts, to prove the cleanup works. And with Cache
          Components, Next.js keeps recently visited pages mounted but hidden with React’s{" "}
          <Code>{"<Activity>"}</Code>: React runs every effect’s cleanup when the page is hidden, and the setup again
          when it is shown, followed in development by Strict Mode’s extra cleanup and setup. An effect whose cleanup
          mirrors its setup handles all of this without extra code.
        </p>
      </Prose>

      <Demo
        title="A chat room that stays connected to the selected room"
        kind="client"
        file={["app/(lessons)/effects/_demos/chat-room.tsx", "app/(lessons)/effects/_lib/chat-connection.ts"]}
        instructions="Change the room, then turn off “Show the chat room” and turn it back on. Then visit another page and come back, and read the log."
      >
        <ChatRoomDemo />
      </Demo>

      <KeyPoints>
        <li>
          On a page load in development, the log starts with a connect, a disconnect and a second connect, and open
          connections settles at 1.
        </li>
        <li>Changing the room disconnects from the old room before it connects to the new one.</li>
        <li>Turning the room off unmounts it, and its cleanup closes the connection.</li>
        <li>
          After a visit to another page, the log shows a disconnect from when this page was hidden and a reconnect from
          when it came back, followed in development by Strict Mode’s extra disconnect and connect. The selected room
          survived the trip.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Three lifecycle methods then, one effect now"
        then={{ label: "componentDidMount, componentDidUpdate, componentWillUnmount", code: THEN_LIFECYCLES }}
        now={{ label: "useEffect with a cleanup and [roomId]", code: NOW_EFFECT, note: "Trimmed from the demo above." }}
      >
        <p>
          The class spreads one concern over three methods, and nothing reminds you to write the update case: without{" "}
          <Code>componentDidUpdate</Code>, the component stays connected to the room it mounted with. The effect states
          the synchronization once. The dependency array tells React when to redo it, and the{" "}
          <Code>exhaustive-deps</Code> lint rule flags a value you read but didn’t list.
        </p>
        <p>
          For most code, those three methods together map to one <Code>useEffect</Code>. When code has to run before
          the browser paints, such as measuring an element before showing a tooltip, <Code>useLayoutEffect</Code> is
          the closer match.
        </p>
      </ThenVsNow>

      <Callout tone="rule" title="Fix the cleanup, not the second run">
        <p>
          If an effect misbehaves when Strict Mode runs it twice, it will misbehave when Activity hides the page or a
          dependency changes. Don’t add a ref that skips the second setup. Write the cleanup that undoes the first one.
        </p>
      </Callout>

      <Callout tone="note" title="Layout effects and ref callbacks">
        <p>
          <Code>useLayoutEffect</Code> runs before the browser paints. Besides measuring layout, the Next.js guide on
          preserving UI state uses its cleanup to close a dropdown or pause a video when Activity hides a page. An
          integration tied to a single DOM node can also live in a ref callback, which can return its own cleanup.
          For more on refs, see <a href="/hooks#refs">the refs lesson</a>.
        </p>
      </Callout>
    </Lesson>
  );
}
