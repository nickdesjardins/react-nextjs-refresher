import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { actionsModule, getPage, lessonProps } from "@/lib/modules";
import { FormStatusDemo } from "../_demos/form-status-demo";

const page = getPage(actionsModule, "/actions");

// Then: the form owns an isSubmitting flag and threads it into the button.
const THEN_PROPS = `
  function SubmitButton({ isSubmitting, children }) {
    return <button disabled={isSubmitting}>{isSubmitting ? "Posting…" : children}</button>;
  }

  function CommentForm() {
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event) {
      event.preventDefault();
      setIsSubmitting(true);
      try {
        await postComment(new FormData(event.currentTarget));
      } finally {
        setIsSubmitting(false);
      }
    }

    return (
      <form onSubmit={handleSubmit}>
        <textarea name="comment" />
        <SubmitButton isSubmitting={isSubmitting}>Post comment</SubmitButton>
      </form>
    );
  }
`;

// Now: trimmed from ../_demos/submit-button.tsx and ../_demos/form-status-demo.tsx.
const NOW_USE_FORM_STATUS = `
  "use client";
  import { useFormStatus } from "react-dom";

  export function SubmitButton({ children, pendingLabel, previewField }: SubmitButtonProps) {
    const { pending, data } = useFormStatus();
    const preview = pending ? data.get(previewField) : null;
    return (
      <div>
        <Button type="submit" disabled={pending}>{pending ? pendingLabel : children}</Button>
        <span aria-live="polite">{typeof preview === "string" ? \`Sending “\${preview}”\` : ""}</span>
      </div>
    );
  }

  // The form passes the button nothing about its status:
  <form action={sendComment}>
    <Textarea name="comment" required />
    <SubmitButton pendingLabel="Posting…" previewField="comment">Post comment</SubmitButton>
  </form>
`;

/**
 * Lesson: useFormStatus lets any component inside a <form> read that form's
 * pending state and submitted data, so a reusable submit button needs no props.
 */
export function UseFormStatusLesson() {
  return (
    <Lesson {...lessonProps(page, "use-form-status")}>
      <Prose>
        <p>
          <Code>useActionState</Code> hands pending state to the component that owns the form. A submit button from
          your design system usually sits further down, and it shouldn’t need a prop from every form it appears in.{" "}
          <Code>useFormStatus</Code>, from <Code>react-dom</Code>, lets any component rendered inside a{" "}
          <Code>{"<form>"}</Code> read that form’s status directly.
        </p>
        <p>
          It returns four fields. <Code>pending</Code> is true while the form’s action runs. <Code>data</Code> is the{" "}
          <Code>FormData</Code> being submitted, so a button can show what is on its way. <Code>method</Code> and{" "}
          <Code>action</Code> describe the submission. While the form is idle, <Code>data</Code>,{" "}
          <Code>method</Code> and <Code>action</Code> are all <Code>null</Code>.
        </p>
        <p>
          The hook reads the nearest <Code>{"<form>"}</Code> above the component that calls it. That’s why each
          button below reports only its own form. It’s also why the component that renders a form can’t read that
          form’s status: the form is below it, not above.
        </p>
        <p>
          The button needs <Code>{'"use client"'}</Code> because it calls a hook. The form around it doesn’t: a Server
          Component can render <Code>{"<form action={serverAction}>"}</Code> with a client{" "}
          <Code>SubmitButton</Code> inside, and only the button ships JavaScript.
        </p>
      </Prose>

      <Demo
        title="One submit button, two forms"
        kind="client"
        file={[
          "app/(lessons)/actions/_demos/submit-button.tsx",
          "app/(lessons)/actions/_demos/form-status-demo.tsx",
          "app/(lessons)/actions/_lib/actions.ts",
        ]}
        instructions="Post a comment and watch its button while the server works. Then fill in both forms, press both buttons quickly, and compare the buttons, the line under the forms and the log."
      >
        <FormStatusDemo />
      </Demo>

      <KeyPoints>
        <li>
          While a form’s action runs, its button disables itself, changes its label and shows the value it read
          with <Code>data.get()</Code>.
        </li>
        <li>
          The other form’s button keeps its idle label, because each button reads only the form it is inside.
        </li>
        <li>
          The component that renders both forms also calls <Code>useFormStatus</Code>, and its{" "}
          <Code>pending</Code> stays false the whole time.
        </li>
        <li>
          Press both buttons quickly and the second answer reaches the log about 1.5 seconds after the first: Next
          sends Server Actions from the browser one at a time. Both buttons stay pending until then, because React
          currently ends the pending state of overlapping Actions together.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="An isSubmitting prop then, useFormStatus now"
        then={{ label: "An isSubmitting flag passed down as a prop", code: THEN_PROPS }}
        now={{ label: "useFormStatus inside the form", code: NOW_USE_FORM_STATUS }}
      >
        <p>
          The prop version works, but every form that uses the button has to own the flag, set it in{" "}
          <Code>try</Code> and clear it in <Code>finally</Code>, and remember to pass it down. With{" "}
          <Code>useFormStatus</Code> the button finds out for itself, so the same component works in any form,
          including one rendered on the server.
        </p>
        <p>
          The status follows the form’s action, which React runs as a transition: pending starts when the form
          submits and ends when the action settles. If you met this hook before React 19, it only reported{" "}
          <Code>pending</Code>. React 19 added <Code>data</Code>, <Code>method</Code> and <Code>action</Code>.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="pending is always false">
        <p>
          If <Code>useFormStatus</Code> never reports a pending state, check where you call it. In the component that
          renders the <Code>{"<form>"}</Code>, it has no parent form to read. Move the call into a component rendered
          inside the form, as <Code>SubmitButton</Code> does.
        </p>
      </Callout>
    </Lesson>
  );
}
