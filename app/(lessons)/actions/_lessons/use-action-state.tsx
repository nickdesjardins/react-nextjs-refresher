import { Boundary } from "@/components/lesson/boundary";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { actionsModule, getPage, lessonProps } from "@/lib/modules";
import { RsvpReplies } from "../_components/rsvp-replies";
import { RsvpForm } from "../_demos/rsvp-form";

const page = getPage(actionsModule, "/actions");

// Now: trimmed from ../_lib/actions.ts (the 700 ms fake delay is left out).
const NOW_SUBMIT_RSVP = `
  "use server";

  export async function submitRsvp(_previous: RsvpState, formData: FormData): Promise<RsvpState> {
    const values = readRsvpForm(formData);
    const errors = validateRsvp(values);

    // Only the server can run this check: it needs the stored replies.
    if (!errors.email && hasReplyFrom(values.email)) {
      errors.email = \`\${values.email} has already replied.\`;
    }

    if (hasErrors(errors)) {
      return { status: "invalid", values, errors, message: "Fix the marked fields and send again." };
    }

    const seats = Number(values.seats);
    insertRsvp({ name: values.name, email: values.email, seats });
    updateTag(RSVP_TAG);
    return { status: "saved", values: emptyRsvpValues, errors: {}, message: \`Thanks, \${values.name}. …\` };
  }
`;

// Then: useFormState from react-dom, which App Router forms used before Next 15.
const THEN_USE_FORM_STATE = `
  "use client";
  import { useFormState, useFormStatus } from "react-dom";

  // useFormState returned no pending flag, so a child component read it.
  function SendButton() {
    const { pending } = useFormStatus();
    return <button disabled={pending}>{pending ? "Sending…" : "Send reply"}</button>;
  }

  export function RsvpForm() {
    const [state, formAction] = useFormState(submitRsvp, initialState);
    return (
      <form action={formAction}>
        <input name="email" defaultValue={state.values.email} />
        {state.errors.email && <p>{state.errors.email}</p>}
        <SendButton />
      </form>
    );
  }
`;

// Now: trimmed from ../_demos/rsvp-form.tsx (one of the three fields shown).
const NOW_USE_ACTION_STATE = `
  "use client";
  import { useActionState, useId } from "react";

  export function RsvpForm() {
    const [state, formAction, isPending] = useActionState(submitRsvp, initialRsvpState);
    const emailId = useId();
    const email = fieldDescriptionIds(emailId);
    return (
      <form action={formAction} noValidate aria-busy={isPending}>
        <Field
          label="Email"
          htmlFor={emailId}
          hint="ada@example.com has already replied: try it. Use a made-up address."
          error={state.errors.email}
        >
          <Input
            id={emailId}
            name="email"
            defaultValue={state.values.email}
            aria-invalid={Boolean(state.errors.email)}
            aria-describedby={state.errors.email ? email.errorId : email.hintId}
          />
        </Field>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Sending your reply…" : "Send reply"}
        </Button>
        <p role="status">{isPending ? "" : state.message}</p>
      </form>
    );
  }
`;

/**
 * Lesson: useActionState turns a Server Action's return value into state,
 * with a pending flag, so a form can show field errors, keep what the user
 * typed, and confirm success without hand-written flags.
 */
export function UseActionStateLesson() {
  return (
    <Lesson {...lessonProps(page, "use-action-state")}>
      <Prose>
        <p>
          When a form calls an action directly, the action’s return value goes nowhere. That’s why the guestbook
          drops bad input without a word. <Code>useActionState</Code> closes the loop. Give it an action and an
          initial state, and it returns three things: the current state, a <Code>formAction</Code> to pass to{" "}
          <Code>{"<form action>"}</Code>, and an <Code>isPending</Code> flag that is true while the action runs.
        </p>
        <p>
          The action’s signature changes with it. It now receives the previous state first and the{" "}
          <Code>FormData</Code> second, and whatever it returns becomes the next state. That makes it the place to
          report validation errors. Return them as data rather than throwing: a thrown error goes to the nearest
          error boundary, while a returned one can sit next to the field it describes.
        </p>
        <p>
          One detail is easy to miss. After a function action finishes, React resets the form, so every
          uncontrolled field goes back to its <Code>defaultValue</Code>. If the action only returned errors, the
          user would lose what they typed. So the action also returns the submitted <Code>values</Code>, and each
          field renders them as its <Code>defaultValue</Code>. On success it returns empty values, and the same reset
          clears the form.
        </p>
        <p>
          Validation runs inside the action because the action is a public endpoint. Some checks can only run there:
          this form rejects an email that has already replied, which needs the stored replies. The form sets{" "}
          <Code>noValidate</Code> so you can see the server’s answers. In a real form, keep <Code>required</Code> and{" "}
          <Code>{'type="email"'}</Code> as a quick first pass in the browser. Because the action is a Server Action,
          the form also works before JavaScript loads: the server runs the action and renders the page with the state
          it returned.
        </p>
      </Prose>

      <CodeBlock code={NOW_SUBMIT_RSVP} lang="ts" title="app/(lessons)/actions/_lib/actions.ts" />

      <Demo
        title="An RSVP form validated on the server"
        kind="mixed"
        file={[
          "app/(lessons)/actions/_demos/rsvp-form.tsx",
          "app/(lessons)/actions/_lib/actions.ts",
          "app/(lessons)/actions/_lib/rsvp-types.ts",
          "app/(lessons)/actions/_components/rsvp-replies.tsx",
        ]}
        instructions="Send the form empty, then fix one field at a time. Try ada@example.com to hit the check only the server can make, then send a valid reply and watch the summary update."
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Boundary kind="client" label="<RsvpForm> (client)">
            <RsvpForm />
          </Boundary>
          <Boundary kind="server" label="<RsvpReplies> (cached read)">
            <RsvpReplies />
          </Boundary>
        </div>
        <p className="mt-4 text-xs text-ink-3">
          Replies live in server memory, and restarting the dev server resets them. On a serverless host like the live
          site, each instance keeps its own copy, so replies can reset or differ from one request to the next. Other
          visitors can see the names in the summary, so use made-up details.
        </p>
      </Demo>

      <KeyPoints>
        <li>
          Each invalid field is marked with <Code>aria-invalid</Code> and gets its own message, linked to the input
          through <Code>aria-describedby</Code>. What you typed survives React’s reset.
        </li>
        <li>
          While the action runs, <Code>isPending</Code> disables the button and changes its label. There is no{" "}
          <Code>useState</Code> flag in the component.
        </li>
        <li>
          ada@example.com passes the format check and still fails, because only the server knows who has replied.
        </li>
        <li>
          A valid reply clears the form, shows the returned message, and updates the summary beside it in the same
          response, because the action calls <Code>updateTag</Code>.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="useFormState then, useActionState now"
        then={{ label: "useFormState from react-dom, pending read in a child component", code: THEN_USE_FORM_STATE }}
        now={{ label: "useActionState from react, with isPending built in", code: NOW_USE_ACTION_STATE }}
      >
        <p>
          Before Next 15, App Router forms used <Code>useFormState</Code> from <Code>react-dom</Code>. It returned the
          state and the dispatch function but no pending flag, so the usual workaround was a separate button
          component. React 19 renamed the hook <Code>useActionState</Code>, moved it to <Code>react</Code> and added{" "}
          <Code>isPending</Code>, so the component that owns the form can show its own pending state. The old name
          still exists but is deprecated, and React logs an error in development when you call it.
        </p>
        <p>
          If your last forms predate both hooks, the <a href="#server-actions">first lesson’s comparison</a> shows the
          older pattern: an API route, a <Code>fetch</Code> POST, and <Code>isLoading</Code> and{" "}
          <Code>error</Code> flags you managed yourself. Here the action is the endpoint, <Code>isPending</Code> is the
          loading flag, and the returned state carries the errors.
        </p>
      </ThenVsNow>

      <Callout tone="note" title="The form remembers you">
        <p>
          Type something, go to another page, and come back: the values and the last message are still here. Next
          keeps up to three recently visited pages mounted but hidden, state included, instead of discarding them. The{" "}
          <a href="/concurrent#activity">Activity lesson</a> explains how.
        </p>
      </Callout>
    </Lesson>
  );
}
