"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { EventLog, useEventLogStore, type EventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

/**
 * Live demo for /effects#reset-with-key.
 *
 * Client Component: it holds draft state for a note editor.
 *
 * The same note editor, reset two ways when you pick another contact:
 * - <NoteWithEffectReset> clears the draft in an effect: a deliberate
 *   anti-pattern. It commits the old draft under the new name first, it
 *   forgets the "urgent" field, and it clears the draft again whenever
 *   Activity shows the page, because the effect runs again.
 * - <NoteEditor key={contact.id}> gets a new instance per contact, so every
 *   piece of its state starts fresh.
 */

const CONTACTS = [
  { id: "ada", name: "Ada" },
  { id: "bao", name: "Bao" },
  { id: "chidi", name: "Chidi" },
] as const;

type Contact = (typeof CONTACTS)[number];

export function ContactNotesDemo() {
  const effectHeadingId = useId();
  const keyHeadingId = useId();
  const [contactId, setContactId] = useState<Contact["id"]>("ada");
  const staleLog = useEventLogStore();
  const contact = CONTACTS.find((candidate) => candidate.id === contactId) ?? CONTACTS[0];

  return (
    // grid-cols-1 (a minmax(0, 1fr) column) keeps a long unbroken draft, which
    // the log echoes, from widening the demo past a narrow screen.
    <div className="grid grid-cols-1 gap-5">
      <div role="group" aria-label="Contact" className="flex flex-wrap gap-2">
        {CONTACTS.map((candidate) => (
          <Button
            key={candidate.id}
            aria-pressed={candidate.id === contactId}
            onClick={() => setContactId(candidate.id)}
            className="aria-pressed:border-ink aria-pressed:bg-sunken"
          >
            {candidate.name}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section aria-labelledby={effectHeadingId} className="grid content-start gap-3">
          <h4 id={effectHeadingId} className="font-bold text-ink">
            Reset by an effect
          </h4>
          <NoteWithEffectReset contact={contact} staleLog={staleLog} />
        </section>
        <section aria-labelledby={keyHeadingId} className="grid content-start gap-3">
          <h4 id={keyHeadingId} className="font-bold text-ink">
            Reset by a key
          </h4>
          <NoteEditor key={contact.id} contact={contact} />
        </section>
      </div>

      <EventLog
        store={staleLog}
        title="What the effect version left behind"
        emptyText="Nothing yet. Write a note or mark it urgent, then pick another contact."
      />
    </div>
  );
}

function NoteWithEffectReset({ contact, staleLog }: { contact: Contact; staleLog: EventLogStore }) {
  const [draft, setDraft] = useState("");
  const [urgent, setUrgent] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- deliberate anti-pattern: resetting state when a prop changes
    setDraft("");
    // Bug on purpose: this effect forgets to reset `urgent`.
  }, [contact.id]);

  // Demo instrumentation, not part of the pattern: on the first commit after
  // a switch, log what is still on screen from the previous contact.
  const committedContactId = useRef<string>(contact.id);
  useEffect(() => {
    if (committedContactId.current === contact.id) return;
    committedContactId.current = contact.id;
    if (draft !== "") {
      staleLog.log(`Committed the note to ${contact.name} with the previous draft: “${draft}”`, "warn");
    }
    if (urgent) {
      staleLog.log(`The note to ${contact.name} is still marked urgent: the effect forgot that field`, "warn");
    }
  });

  return (
    <NoteFields
      contact={contact}
      draft={draft}
      onDraftChange={setDraft}
      urgent={urgent}
      onUrgentChange={setUrgent}
    />
  );
}

function NoteEditor({ contact }: { contact: Contact }) {
  // A new key means a new instance: this state starts fresh for each contact.
  const [draft, setDraft] = useState("");
  const [urgent, setUrgent] = useState(false);

  return (
    <NoteFields
      contact={contact}
      draft={draft}
      onDraftChange={setDraft}
      urgent={urgent}
      onUrgentChange={setUrgent}
    />
  );
}

type NoteFieldsProps = {
  contact: Contact;
  draft: string;
  onDraftChange: (draft: string) => void;
  urgent: boolean;
  onUrgentChange: (urgent: boolean) => void;
};

function NoteFields({ contact, draft, onDraftChange, urgent, onUrgentChange }: NoteFieldsProps) {
  const draftId = useId();

  return (
    <div className="grid gap-3 rounded-lg border border-rule bg-paper p-3">
      <div className="grid gap-1.5">
        <label htmlFor={draftId} className="text-sm font-semibold text-ink">
          Note to {contact.name}
        </label>
        <Textarea id={draftId} value={draft} onChange={(event) => onDraftChange(event.target.value)} rows={3} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Switch checked={urgent} onChange={(event) => onUrgentChange(event.target.checked)} label="Mark as urgent" />
        <CommitCounter />
      </div>
    </div>
  );
}
