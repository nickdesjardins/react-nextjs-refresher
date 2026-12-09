import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { effectsModule, getPage, lessonProps } from "@/lib/modules";
import { ContactNotesDemo } from "../_demos/contact-notes";

const page = getPage(effectsModule, "/effects");

// Then: resetting each field by hand when an id prop changes.
const THEN_DID_UPDATE_RESET = `
  class NoteEditor extends React.Component {
    state = { draft: "", urgent: false };

    componentDidUpdate(prevProps) {
      if (prevProps.contactId !== this.props.contactId) {
        // Every field, listed by hand. Add a field, remember to add it here.
        this.setState({ draft: "", urgent: false });
      }
    }

    render() {
      // ...
    }
  }
`;

// Now: trimmed from ../_demos/contact-notes.tsx.
const NOW_KEY = `
  // The parent gives each contact its own editor instance.
  <NoteEditor key={contact.id} contact={contact} />

  function NoteEditor({ contact }: { contact: Contact }) {
    // A new key means a new instance: this state starts fresh for each contact.
    const [draft, setDraft] = useState("");
    const [urgent, setUrgent] = useState(false);
    // ...
  }
`;

/**
 * Lesson: change a component's key to reset all of its state, instead of an
 * effect that resets state when a prop changes.
 */
export function ResetWithKeyLesson() {
  return (
    <Lesson {...lessonProps(page, "reset-with-key")}>
      <Prose>
        <p>
          React keeps a component’s state for as long as the same component renders at the same place in the tree. A
          prop changing doesn’t reset anything: an editor that receives another contact keeps the draft you were
          writing to the previous one. Usually that’s what you want. When it isn’t, give the component a{" "}
          <Code>key</Code> that identifies what it edits.
        </p>
        <p>
          React treats a component with a different key as a different component. It throws away the old instance,
          with all of its state, its children’s state and its DOM, and mounts a new one. One attribute resets
          everything, including fields you add later.
        </p>
        <p>
          The effect alternative watches the id and calls the setters by hand. It first commits the old state under the
          new name, then renders again once the effect has run. And it resets only the fields someone remembered to
          list.
        </p>
      </Prose>

      <Demo
        title="Two note editors, two ways to reset"
        kind="client"
        file="app/(lessons)/effects/_demos/contact-notes.tsx"
        instructions="Write a note to Ada in both editors and mark both urgent. Then pick Bao and compare the two editors, their render counts and the log."
      >
        <ContactNotesDemo />
      </Demo>

      <KeyPoints>
        <li>
          Both drafts are empty after the switch, but the log shows that the effect version first committed the old
          draft under the new name.
        </li>
        <li>
          The effect version keeps the urgent flag, because its effect clears the draft and forgets that field. The
          keyed editor resets both.
        </li>
        <li>
          The keyed editor’s render count starts over at each switch: React created a new instance. The effect
          version’s count keeps climbing.
        </li>
        <li>
          Write a draft in both editors, then visit another page and come back. The effect version’s draft is gone,
          because its reset effect ran again when the page was shown. The keyed editor still holds yours.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A manual reset then, a key now"
        then={{ label: "componentDidUpdate comparing the previous id", code: THEN_DID_UPDATE_RESET }}
        now={{ label: "key={contact.id}", code: NOW_KEY, note: "Trimmed from the demo above." }}
      >
        <p>
          Keys aren’t new: a class component with a different key was a different component too. What changed is the
          habit. The class version listed every field by hand and rendered twice per switch, though nobody saw the
          first render, because a <Code>setState</Code> in <Code>componentDidUpdate</Code> is processed before the
          browser paints. Its direct hook translation is an effect, which runs after the commit, so the stale draft can
          reach the screen, and it still depends on a complete list of fields.
        </p>
        <p>
          A key moves the decision to the parent, which knows what the editor is for. The editor itself gets simpler: it
          only holds state, and never has to notice that its identity changed.
        </p>
      </ThenVsNow>

      <Callout tone="note" title="Keys and pages that stay mounted">
        <p>
          With Cache Components, a recently visited page keeps its state, because Next.js hides it with Activity
          instead of unmounting it. The Next.js guide on preserving UI state uses a key for the same job as this demo: key a form
          by user ID, so a draft written by one user never shows up for another. The Next.js docs also describe{" "}
          <Code>useRouter().bfcacheId</Code>, a key that changes when a push or replace navigation creates the page
          afresh but stays the same on back and forward. They recommend it only as a last resort, for example while
          migrating an older codebase.
        </p>
      </Callout>
    </Lesson>
  );
}
