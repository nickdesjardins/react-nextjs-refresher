import { Boundary } from "@/components/lesson/boundary";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { actionsModule, getPage, lessonProps } from "@/lib/modules";
import { IdeaBoard } from "../_components/idea-board";

const page = getPage(actionsModule, "/actions");

// Then: an async click handler that owns its loading and error flags.
const THEN_ASYNC_HANDLER = `
  function UpvoteButton({ idea, onUpdated }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    return (
      <button
        disabled={loading}
        onClick={async () => {
          setLoading(true);
          try {
            const res = await fetch(\`/api/ideas/\${idea.id}/upvote\`, { method: "POST" });
            if (!res.ok) throw new Error("The vote failed");
            onUpdated(await res.json()); // patch the list by hand
          } catch (err) {
            setError(err.message);
          } finally {
            setLoading(false);
          }
        }}
      >
        {loading ? "Voting…" : "Upvote"}
      </button>
    );
  }
`;

// Now: trimmed from ../_demos/idea-list.tsx.
const NOW_TRANSITION = `
  function IdeaRow({ idea, events }: { idea: Idea; events: EventLogStore }) {
    const [isPending, startTransition] = useTransition();

    function handleUpvote() {
      startTransition(async () => {
        // The action's return value comes back to this handler.
        const result = await upvoteIdea(idea.id);
        if (result.ok) {
          events.log(\`Returned { ok: true, votes: \${result.votes} } for “\${result.title}”\`, "success");
        }
      });
    }

    return (
      <Button onClick={handleUpvote} disabled={isPending}>
        {isPending ? <Spinner /> : null}
        Upvote
      </Button>
    );
  }
`;

/**
 * Lesson: Server Actions called from event handlers inside startTransition,
 * their return values, and formAction for several actions in one form.
 */
export function ActionsOutsideFormsLesson() {
  return (
    <Lesson {...lessonProps(page, "actions-outside-forms")}>
      <Prose>
        <p>
          Forms aren’t the only way to call an action. A Server Action is an async function, so a click handler can
          call it and await its result. Wrap the call in <Code>startTransition</Code> so React treats it as an Action.
          With the <Code>startTransition</Code> that <Code>useTransition</Code> returns, you also get an{" "}
          <Code>isPending</Code> flag for that call, and an error thrown inside it reaches the nearest error boundary.
        </p>
        <p>
          Unlike a form action, a call like this can use the return value. <Code>upvoteIdea</Code> returns the new
          vote count, and the log under the board prints it. Return values are serialized and sent to the browser, so
          shape them for the UI and leave out anything the page shouldn’t see.
        </p>
        <p>
          Each row calls <Code>useTransition</Code> for itself, so only the row you clicked shows a spinner. Click two
          rows quickly and both spin, but the log shows the answers arriving one after the other: Next sends Server
          Actions from the browser one at a time. Both spinners stop when the second answer is back, because React
          currently ends the pending state of overlapping Actions together. If you need work done in parallel, do it
          inside a single action.
        </p>
        <p>
          Inside a form, <Code>formAction</Code> on a submit button replaces the form’s action for that button. One
          set of fields can then feed different actions: “Add idea” runs <Code>addIdea</Code>, and “Add it with my
          vote” runs <Code>addIdeaWithVote</Code> with the same <Code>FormData</Code>. Each Remove button sits in a
          form of its own, with the idea’s id bound to <Code>removeIdea</Code>, so it needs no click handler at all.
        </p>
      </Prose>

      <Demo
        title="An idea board driven by click handlers and form buttons"
        kind="mixed"
        file={[
          "app/(lessons)/actions/_demos/idea-list.tsx",
          "app/(lessons)/actions/_components/idea-board.tsx",
          "app/(lessons)/actions/_lib/actions.ts",
        ]}
        instructions="Upvote an idea and watch its button while the action runs, then read what the action returned. Add an idea with each of the two buttons, and remove one."
      >
        <Boundary kind="server" label="<IdeaBoard> (cached read)">
          <IdeaBoard />
        </Boundary>
        <p className="mt-4 text-xs text-ink-3">
          Ideas live in server memory, and restarting the dev server resets them. On a serverless host like the live
          site, each instance keeps its own copy, so ideas can reset or differ from one request to the next. Other
          visitors can see the ideas you add.
        </p>
      </Demo>

      <KeyPoints>
        <li>
          Only the clicked row’s Upvote button shows a spinner and disables itself, because each row has its own{" "}
          <Code>useTransition</Code>.
        </li>
        <li>
          The log prints the object <Code>upvoteIdea</Code> returned. The vote count changes in the same response,
          because the action also calls <Code>updateTag</Code>.
        </li>
        <li>
          Both add buttons submit the same field to different actions: an idea added with “Add it with my vote”
          starts at one vote.
        </li>
        <li>
          Remove has no <Code>onClick</Code>. Each row’s form posts to <Code>removeIdea</Code> with that row’s id
          bound.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A loading flag then, a transition now"
        then={{ label: "An async click handler with loading and error state", code: THEN_ASYNC_HANDLER }}
        now={{ label: "startTransition around the action call", code: NOW_TRANSITION }}
      >
        <p>
          The <Code>fetch</Code> version owns a loading flag, an error flag and the job of patching the list
          afterward. In the transition version, <Code>isPending</Code> comes from React, the list updates because the
          action calls <Code>updateTag</Code>, and an unexpected error goes to the error boundary instead of a
          hand-written <Code>catch</Code>. Expected failures, like voting for an idea that someone removed first,
          still come back as a value you can show.
        </p>
        <p>
          When you don’t need <Code>isPending</Code>, for example because an optimistic update already shows the
          change, import the standalone <Code>startTransition</Code> from <Code>react</Code> instead of calling the
          hook.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="A bare call isn’t tracked">
        <p>
          You can call an action from a handler without <Code>startTransition</Code>, and it still runs. But React
          doesn’t track it: there’s no pending state, a state update after the <Code>await</Code> isn’t part of a
          transition, and an error it throws skips your error boundaries, as errors in event handlers always do.
        </p>
      </Callout>
    </Lesson>
  );
}
