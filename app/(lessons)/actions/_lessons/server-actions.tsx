import { Boundary } from "@/components/lesson/boundary";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { actionsModule, getPage, lessonProps } from "@/lib/modules";
import { GuestbookEntries, GuestbookForm } from "../_components/guestbook";
import { ScriptStatus } from "../_demos/script-status";

const page = getPage(actionsModule, "/actions");

// Then: a Pages Router API route plus a client form that posts its fields to it with fetch.
const THEN_API_ROUTE = `
  // pages/api/guestbook.ts
  export default async function handler(req, res) {
    if (req.method !== "POST") return res.status(405).end();
    await db.entries.create({ name: req.body.name, message: req.body.message });
    res.status(201).json({ ok: true });
  }

  function GuestbookForm({ onSaved }) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    async function handleSubmit(event) {
      event.preventDefault();
      setIsLoading(true);
      try {
        const body = new URLSearchParams(new FormData(event.currentTarget));
        const res = await fetch("/api/guestbook", { method: "POST", body });
        if (!res.ok) throw new Error("Could not save the entry");
        onSaved(); // fetch the list again
      } catch (err) {
        setError(err.message);
      }
      setIsLoading(false);
    }
    return <form onSubmit={handleSubmit}>{/* fields, spinner, error */}</form>;
  }
`;

// Now: trimmed from ../_lib/actions.ts and ../_components/guestbook.tsx.
const NOW_FORM_ACTION = `
  // _lib/actions.ts
  "use server";

  export async function signGuestbook(formData: FormData) {
    const entry = readGuestbookForm(formData);
    if (!isValidGuestbookEntry(entry)) return;
    insertGuestbookEntry(entry);
    updateTag(GUESTBOOK_TAG);
  }

  // _components/guestbook.tsx: a Server Component, no "use client"
  <form action={signGuestbook}>
    <Input id={nameId} name="name" required />
    <Textarea id={messageId} name="message" required />
    <Button type="submit">Sign the guestbook</Button>
  </form>
`;

/**
 * Lesson: a "use server" function passed to <form action> runs on the server
 * with the form's FormData, works before JavaScript loads, takes extra
 * arguments through .bind, and is a public endpoint that must check its input.
 */
export function ServerActionsLesson() {
  return (
    <Lesson {...lessonProps(page, "server-actions")}>
      <Prose>
        <p>
          A Server Action is an async function marked with <Code>{'"use server"'}</Code>. Put the directive at the
          top of a file and every function it exports becomes a Server Function: the code stays on the server, and
          the browser gets a reference that sends a request back to it. Pass that function to a form’s{" "}
          <Code>action</Code> prop, and submitting the form runs it on the server with the form’s{" "}
          <Code>FormData</Code> as its argument.
        </p>
        <p>
          That replaces a whole stack of code: the API route, the <Code>fetch</Code> call, the{" "}
          <Code>onSubmit</Code> handler. Actions always travel as POST requests, and no other method can call
          them. When the action calls <Code>updateTag</Code>, the response that answers the POST also carries the
          re-rendered page. The guestbook list below is a cached read tagged <Code>actions:guestbook</Code>, so the
          new entry arrives in the same round trip as the action’s answer.
        </p>
        <p>
          The form is plain HTML with a real action, so it doesn’t wait for JavaScript. A form rendered by a Server
          Component submits even when JavaScript is turned off: the browser posts it, the action runs, and the server
          sends back the updated page. Once React has hydrated, it takes over the submit and runs the same action
          without a page load. In a Client Component, a submit made before hydration is queued until React is ready.
        </p>
        <p>
          Extra arguments come from <Code>.bind</Code>. Each Remove button below sits in a small form whose action is{" "}
          <Code>removeGuestbookEntry</Code> with the entry’s id bound to it, through{" "}
          <Code>.bind(null, entry.id)</Code>. The action receives the id first and the <Code>FormData</Code> second.
          Binding works in Server and Client Components, and before JavaScript loads.
        </p>
        <p>
          A bound value isn’t private. The server-rendered form carries it in plain text, in a hidden field, which is
          how the form can post without JavaScript. Anyone can read it or send the action a different id. Next
          encrypts the variables an inline action closes over, but not the arguments you bind, and a hidden input of
          your own exposes the id the same way. So the action treats the id it receives as untrusted input.
        </p>
      </Prose>

      <Demo
        title="A guestbook form that posts to a Server Action"
        kind="mixed"
        file={[
          "app/(lessons)/actions/_components/guestbook.tsx",
          "app/(lessons)/actions/_lib/actions.ts",
          "app/(lessons)/actions/_lib/store.ts",
          "app/(lessons)/actions/_demos/script-status.tsx",
        ]}
        instructions="Sign the guestbook and watch the list update without a page load, then remove an entry. To see the form work without JavaScript, turn JavaScript off in your browser’s developer tools, reload, and sign again."
      >
        {/* grid-cols-1 is minmax(0, 1fr): a long unbroken entry can't widen the column on a phone. */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="grid content-start gap-3">
            <Boundary kind="server" label="<GuestbookForm> (server)">
              <GuestbookForm />
            </Boundary>
            <Boundary kind="client" label="<ScriptStatus> (client)">
              <ScriptStatus />
            </Boundary>
          </div>
          <Boundary kind="server" label="<GuestbookEntries> (cached read)">
            <GuestbookEntries />
          </Boundary>
        </div>
        <p className="mt-4 text-xs text-ink-3">
          Entries live in server memory, and the list keeps the newest five. Restarting the dev server resets them. On
          a serverless host like the live site, each instance keeps its own copy, so entries can reset or differ from
          one request to the next. Other visitors can see what you post, so use a made-up name.
        </p>
      </Demo>

      <KeyPoints>
        <li>
          The new entry shows up without a page load, and the form empties itself: React resets a form after its
          action finishes.
        </li>
        <li>
          The list changes because <Code>signGuestbook</Code> calls <Code>{'updateTag("actions:guestbook")'}</Code>,
          and the re-rendered page comes back in the action’s own response.
        </li>
        <li>
          Remove has no click handler. Each button submits a form whose action already has the entry’s id bound to
          it.
        </li>
        <li>
          With JavaScript off, the badge keeps its server-rendered text and the form still works, through a full page
          load.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="An API route then, a form action now"
        then={{ label: "API route, fetch POST and useState flags (Pages Router)", code: THEN_API_ROUTE }}
        now={{
          label: "A Server Action passed to <form action>",
          code: NOW_FORM_ACTION,
          note: "Trimmed from the demo above. The real action also waits 300 ms to fake a slow database.",
        }}
      >
        <p>
          The old version split one job into three pieces across two files: an endpoint to receive the POST, a submit
          handler to serialize the form and track loading and errors, and a callback to fetch the list again
          afterward. The action does the write next to the data, and the fresh page travels back in the same response,
          so nothing needs a second request.
        </p>
        <p>
          Pending and error state didn’t disappear. They moved into React: the next two lessons get them back with{" "}
          <a href="#use-action-state">useActionState</a> and <a href="#use-form-status">useFormStatus</a>, without a
          hand-written flag. Until then, this form gives no feedback while it waits, and the action drops invalid
          input without saying why.
        </p>
      </ThenVsNow>

      <Callout tone="rule" title="Every action is a public endpoint">
        <p>
          The browser holds a reference it can POST to, and so can anyone else, with any arguments, without your
          form. Check the input, the user and their permissions inside each action, not only in the page that renders
          the form. Next adds an origin check against cross-site requests, a 1 MB body limit and encrypted action ids,
          but those don’t replace your own checks.
        </p>
      </Callout>
    </Lesson>
  );
}
