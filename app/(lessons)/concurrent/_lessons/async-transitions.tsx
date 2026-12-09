import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { concurrentModule, getPage, lessonProps } from "@/lib/modules";
import { AsyncSettingsDemo } from "../_demos/async-settings";

const page = getPage(concurrentModule, "/concurrent");

// Then: a loading flag, an error state and a finally block in every handler.
const THEN_FLAGS = `
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const saved = await saveSettings(draft);
      setProfile(await loadProfile(saved));
    } catch (err) {
      setError(err); // and render the error somewhere
    } finally {
      setIsSaving(false); // forget this and the button stays disabled
    }
  }
`;

// Now: trimmed from ../_demos/async-settings.tsx (first switch on).
const NOW_ASYNC = `
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const saved = await saveSettings(draft, failSaves); // throws when saves fail
      startTransition(() => {
        onSaved(saved);
      });
    });
  }

  // In AsyncSettingsDemo, around the form and the card:
  <SettingsErrorBoundary events={events}>
    <SettingsForm draft={draft} onSaved={showSaved} />
  </SettingsErrorBoundary>
  <Suspense fallback={<ProfileCardFallback events={events} />}>
    <ProfileCard promise={profile} events={events} />
  </Suspense>

  // In ProfileCard:
  const settings = promise ? use(promise) : DEFAULT_SETTINGS;
`;

/**
 * Lesson: pass an async function to startTransition, wrap the updates after
 * each await, and let isPending, Suspense and an error boundary replace the
 * hand-written loading and error state.
 */
export function AsyncTransitionsLesson() {
  return (
    <Lesson {...lessonProps(page, "async-transitions")}>
      <Prose>
        <p>
          <Code>startTransition</Code> also accepts an async function. React calls the function you pass it an
          Action, async or not. <Code>isPending</Code> turns <Code>true</Code> at once and stays <Code>true</Code> until the function has
          finished and its updates are on screen, so there’s no loading flag to set and clear. If the function throws,
          the error goes to the nearest error boundary above the component that called <Code>useTransition</Code>.
        </p>
        <p>
          There’s one catch. React only knows an update belongs to the transition while your function runs
          synchronously. After an <Code>await</Code> that link is lost, so a state update there is urgent again. Wrap
          the updates after an <Code>await</Code> in another <Code>startTransition</Code>. React expects to drop this
          step once JavaScript’s proposed AsyncContext is available; until then, the wrap is the documented fix.
        </p>
        <p>
          You see the difference with Suspense. A transition never hides content that’s already on screen: when the
          new profile card suspends, React keeps the old card and waits. An urgent update gets no such care, so the
          card is swapped for its Suspense fallback while it loads, and <Code>isPending</Code> ends before the card is
          back.
        </p>
        <p>
          The demo calls a fake service in the browser. The same pattern runs Server Functions from event handlers, as{" "}
          <a href="/actions#actions-outside-forms">Calling actions from event handlers</a> shows. Pass a function to a
          form’s <Code>action</Code> prop, directly or through <Code>useActionState</Code>, and React starts the
          transition for you. For an instant result while the save runs, add{" "}
          <a href="/actions#use-optimistic">useOptimistic</a>.
        </p>
      </Prose>

      <Demo
        title="Save settings, then reload the profile card"
        kind="client"
        file={["app/(lessons)/concurrent/_demos/async-settings.tsx", "app/(lessons)/concurrent/_lib/settings.ts"]}
        instructions="Change the name, save, and watch the button and the card. Then turn off the first switch and save again. Last, turn on “Make saves fail” and save once more."
      >
        <AsyncSettingsDemo />
      </Demo>

      <KeyPoints>
        <li>
          With the first switch on, the button shows “Saving…” through the save and the card’s request, and the old
          card stays until the new one is ready.
        </li>
        <li>
          With it off, the update after <Code>await</Code> is urgent: the Suspense fallback replaces the card, and the
          button comes back before the card does.
        </li>
        <li>
          A failed save needs no <Code>try</Code>/<Code>catch</Code>. The error reaches the boundary around the form,
          and the draft survives because it lives outside that boundary.
        </li>
        <li>
          <Code>isPending</Code> follows the whole async function, so there’s no flag to forget to reset.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Loading and error flags then, an async transition now"
        then={{ label: "track the request by hand", code: THEN_FLAGS }}
        now={{
          label: "an async function inside startTransition",
          code: NOW_ASYNC,
          note: "Trimmed from the demo above, with the first switch on. The timeline and the switches are left out.",
        }}
      >
        <p>
          Every async handler used to repeat the same bookkeeping: a flag set before the <Code>await</Code>, cleared
          in a <Code>finally</Code>, and an error state with its own markup. The loading UI was usually a spinner
          that replaced the content.
        </p>
        <p>
          An async transition hands that bookkeeping to React. <Code>isPending</Code> follows the function from start
          to finish, a thrown error goes to an error boundary, and with Suspense the old content stays on screen until
          the new content is ready. Class-based error boundaries, and how they compare, are in{" "}
          <a href="/server-components#errors">When a streamed promise fails</a>.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="Wrap the updates after every await">
        <p>
          Each <Code>await</Code> cuts the link to the transition for the code after it. If your function awaits twice,
          wrap the updates after each one. Updates before the first <Code>await</Code> already belong to the
          transition.
        </p>
      </Callout>

      <Callout tone="note">
        <p>
          The error boundary comes from <Code>catchError</Code> in <Code>next/error</Code>. Its fallback calls{" "}
          <Code>reset()</Code>, which clears the error and renders the form again. <Code>retry()</Code> would also
          refresh the route’s server data, which an error from the browser like this one doesn’t need. In development,
          Next.js also lists errors that a boundary catches in its dev overlay, so a failed save appears there too.
        </p>
      </Callout>
    </Lesson>
  );
}
