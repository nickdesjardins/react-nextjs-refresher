import { Boundary } from "@/components/lesson/boundary";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { actionsModule, getPage, lessonProps } from "@/lib/modules";
import { MessageThread } from "../_components/message-thread";

const page = getPage(actionsModule, "/actions");

// Then: a temporary item in state, swapped or removed by hand.
const THEN_MANUAL_ROLLBACK = `
  function Thread({ initialMessages }) {
    const [messages, setMessages] = useState(initialMessages);
    const [error, setError] = useState(null);

    async function send(text) {
      const temp = { id: \`temp-\${Date.now()}\`, text, sending: true };
      setMessages((current) => [...current, temp]); // show it now
      try {
        const saved = await api.sendMessage(text);
        setMessages((current) => current.map((m) => (m.id === temp.id ? saved : m)));
      } catch (err) {
        setMessages((current) => current.filter((m) => m.id !== temp.id)); // undo by hand
        setError(err.message);
      }
    }
    // ...and merge in newer lists from the server without losing pending items
  }
`;

// Now: trimmed from ../_demos/optimistic-thread.tsx and ../_lib/message-types.ts.
const NOW_USE_OPTIMISTIC = `
  // _lib/message-types.ts: the reducer
  export function addPendingMessage(thread: ThreadMessage[], pending: ThreadMessage) {
    return thread.some((m) => m.id === pending.id) ? thread : [...thread, pending];
  }

  // _demos/optimistic-thread.tsx
  const [thread, addOptimistic] = useOptimistic<ThreadMessage[], ThreadMessage>(messages, addPendingMessage);

  async function sendAction(formData: FormData) {
    // …reads text and failOnPurpose from formData, then cleans and checks the text
    const id = crypto.randomUUID();
    formRef.current?.reset();
    addOptimistic({ id, author: "Visitor", text, sending: true });

    const result = await sendMessage({ id, text, failOnPurpose });
    startTransition(() => setError(result.ok ? null : result.error));
  }

  return <form ref={formRef} action={sendAction}>{/* … */}</form>;
`;

/**
 * Lesson: useOptimistic shows the expected result of an Action at once and
 * drops it when the Action ends, so rollback after a failure is automatic.
 */
export function UseOptimisticLesson() {
  return (
    <Lesson {...lessonProps(page, "use-optimistic")}>
      <Prose>
        <p>
          Some actions almost always succeed: sending a message, liking a post, ticking a box. Making the user wait a
          second for the server before showing the result feels slow. <Code>useOptimistic</Code> shows the expected
          result right away and removes it on its own if the server says no.
        </p>
        <p>
          It takes the real value, here the messages that came from the server, and an optional reducer. It returns
          the value to render and a function that adds an optimistic update. While no Action is pending, the value
          to render is the real one. While an Action runs, React passes the real value and each update through your
          reducer. When the Action ends, React throws the optimistic layer away and shows the real value again. By
          then it contains the saved message, or, after a failure, it doesn’t.
        </p>
        <p>
          So rollback is the default. There’s no copy of the old list to restore and no <Code>catch</Code> block. Call
          the update function inside an Action, here the form’s action, before the <Code>await</Code>. Call it
          outside a transition and React logs an error in development.
        </p>
        <p>
          Two details from the demo are worth copying. The message id is created in the action with{" "}
          <Code>crypto.randomUUID()</Code> and sent to the server, so the saved message keeps the optimistic one’s
          React key and its row updates in place. And the reducer skips an id that the real list already contains,
          because React runs the reducer again whenever new real data arrives while the Action is still pending.
        </p>
      </Prose>

      <Demo
        title="Messages that appear before the server answers"
        kind="mixed"
        file={[
          "app/(lessons)/actions/_demos/optimistic-thread.tsx",
          "app/(lessons)/actions/_lib/message-types.ts",
          "app/(lessons)/actions/_components/message-thread.tsx",
          "app/(lessons)/actions/_lib/actions.ts",
        ]}
        instructions="Send a message and watch it appear at once, marked as sending, until the server saves it. Then turn on “Make the next send fail” and send another."
      >
        <Boundary kind="server" label="<MessageThread> (cached read)">
          <MessageThread />
        </Boundary>
        <p className="mt-4 text-xs text-ink-3">
          The server waits 1.2 seconds before answering. Messages live in server memory, the thread keeps the newest
          six, and restarting the dev server resets it. On a serverless host like the live site, each instance keeps
          its own copy, so the thread can reset or differ from one request to the next. Other visitors can see what
          you send, which is why the messages you send are signed “Visitor”.
        </p>
      </Demo>

      <KeyPoints>
        <li>
          Your message appears the moment you send it, dashed and marked “Sending”, about a second before the server
          answers.
        </li>
        <li>
          When the server saves it, the badge disappears and the row stays where it is: the saved message has the
          same id, so React keeps the same element.
        </li>
        <li>
          With the switch on, the message disappears when the action ends and the server’s error takes its place.
          No rollback code ran.
        </li>
        <li>
          The switch turns itself off after one send, because the action resets the form, switch included.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Manual rollback then, useOptimistic now"
        then={{ label: "A temporary item in useState, undone in a catch block", code: THEN_MANUAL_ROLLBACK }}
        now={{ label: "useOptimistic with a reducer, updated inside the form action", code: NOW_USE_OPTIMISTIC }}
      >
        <p>
          The manual version has to create a temporary item, swap it for the saved one, remove it on failure, and
          merge newer lists from the server without losing it. <Code>useOptimistic</Code> keeps the optimistic layer
          apart from the real list. The real list is always whatever the server last rendered, and the layer
          disappears when the Action ends, however it ends.
        </p>
        <p>
          Expected failures should come back as values, as they do here, so the component can show a message. If the
          action threw instead, the optimistic message would still disappear, but the error would go to the nearest
          error boundary.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="Only optimistic updates show during an Action">
        <p>
          Inside an Action, an optimistic update renders immediately, but a <Code>useState</Code> setter waits until
          the Action finishes. And a setter that runs after an <Code>await</Code> is no longer part of the Action, so
          the demo wraps it in <Code>startTransition</Code> again. That’s also why the demo hides the old error while
          a message is sending, instead of clearing it at the start of the action.
        </p>
      </Callout>
    </Lesson>
  );
}
