"use client";

import { catchError, type ErrorInfo } from "next/error";
import { Suspense, use, useEffect, useId, useRef, useState, useTransition, type SubmitEvent } from "react";
import { EventLog, useEventLogStore, type EventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_SETTINGS, loadProfile, saveSettings, THEMES, type Settings } from "../_lib/settings";
import { ChoiceGroup } from "./choice-group";

/**
 * Live demo for /concurrent#async-transitions.
 *
 * Saving runs as an async transition: isPending is true from the click until
 * the async function finishes and its updates are on screen. After the save,
 * the profile card gets a new promise and suspends while it loads.
 * - Switch on: the update after `await` is wrapped in startTransition again,
 *   so it joins the transition. React keeps the old card on screen, and
 *   isPending stays true until the new card is ready.
 * - Switch off: the update after `await` is urgent. The Suspense fallback
 *   replaces the card, and isPending turns false before the card is back.
 * A failed save throws inside the transition, and the error reaches the
 * error boundary around the component that called useTransition.
 *
 * The draft lives here, outside the error boundary, so it survives an error.
 */
export function AsyncSettingsDemo() {
  const [wrapAfterAwait, setWrapAfterAwait] = useState(true);
  const [failSaves, setFailSaves] = useState(false);
  const [draft, setDraft] = useState<Settings>(DEFAULT_SETTINGS);
  const [profile, setProfile] = useState<Promise<Settings> | null>(null);
  const events = useEventLogStore();

  // Runs after the save finishes, inside or outside a transition.
  function showSaved(saved: Settings) {
    setProfile(loadProfile(saved));
  }

  // grid-cols-1 (minmax(0, 1fr)) keeps a long name typed by the reader from widening the page.
  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Switch
          label="Wrap the update after await in startTransition"
          checked={wrapAfterAwait}
          onChange={(event) => setWrapAfterAwait(event.target.checked)}
        />
        <Switch label="Make saves fail" checked={failSaves} onChange={(event) => setFailSaves(event.target.checked)} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SettingsErrorBoundary events={events}>
          <SettingsForm
            draft={draft}
            onDraftChange={setDraft}
            wrapAfterAwait={wrapAfterAwait}
            failSaves={failSaves}
            onSaved={showSaved}
            events={events}
          />
        </SettingsErrorBoundary>

        <Suspense fallback={<ProfileCardFallback events={events} />}>
          <ProfileCard promise={profile} events={events} />
        </Suspense>
      </div>

      <EventLog store={events} title="Save timeline" emptyText="Press “Save settings” to start the timeline." />
    </div>
  );
}

type SettingsFormProps = {
  draft: Settings;
  onDraftChange: (draft: Settings) => void;
  wrapAfterAwait: boolean;
  failSaves: boolean;
  onSaved: (saved: Settings) => void;
  events: EventLogStore;
};

function SettingsForm({ draft, onDraftChange, wrapAfterAwait, failSaves, onSaved, events }: SettingsFormProps) {
  const nameId = useId();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    events.log("Clicked “Save settings”");
    startTransition(async () => {
      const saved = await saveSettings(draft, failSaves); // throws when saves fail
      if (wrapAfterAwait) {
        events.log("Saved. The card update joins the transition");
        startTransition(() => {
          onSaved(saved);
        });
      } else {
        events.log("Saved. The card update runs outside any transition", "warn");
        onSaved(saved); // urgent: not part of the transition
      }
    });
  }

  // Log isPending when it changes on screen. The ref skips the first run,
  // and Strict Mode's repeat of it.
  const loggedPending = useRef(isPending);
  useEffect(() => {
    if (loggedPending.current === isPending) return;
    loggedPending.current = isPending;
    if (isPending) events.log("isPending is true: the button shows “Saving…”");
    else events.log("isPending is false: the button is back", "success");
  }, [isPending, events]);

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Settings"
      className="grid content-start gap-4 rounded-lg border border-rule bg-surface p-4"
    >
      <Field label="Display name" htmlFor={nameId}>
        <Input
          id={nameId}
          value={draft.displayName}
          onChange={(event) => onDraftChange({ ...draft, displayName: event.target.value })}
          autoComplete="off"
        />
      </Field>
      <div className="grid gap-1.5">
        <p className="text-sm font-semibold text-ink">Theme</p>
        <ChoiceGroup
          label="Theme"
          choices={THEMES}
          value={draft.theme}
          onChange={(theme) => onDraftChange({ ...draft, theme })}
        />
      </div>
      <div>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? (
            <>
              <Spinner /> Saving…
            </>
          ) : (
            "Save settings"
          )}
        </Button>
      </div>
    </form>
  );
}

type ProfileCardProps = { promise: Promise<Settings> | null; events: EventLogStore };

/** Reads the latest profile request with use(). Suspends while it loads. */
function ProfileCard({ promise, events }: ProfileCardProps) {
  const settings = promise ? use(promise) : DEFAULT_SETTINGS;

  const loggedSettings = useRef(settings);
  useEffect(() => {
    if (loggedSettings.current === settings) return;
    loggedSettings.current = settings;
    events.log(`The profile card shows “${settings.displayName}”`, "success");
  }, [settings, events]);

  const theme = THEMES.find((choice) => choice.value === settings.theme)?.label ?? settings.theme;
  return (
    <section
      aria-label="Profile card"
      className="grid grid-cols-1 content-start gap-2 rounded-lg border border-rule bg-surface p-4"
    >
      <p className="text-sm text-ink-3">Profile card</p>
      <p className="break-words text-2xl font-extrabold text-ink">{settings.displayName}</p>
      <p className="text-sm text-ink-2">Theme: {theme}</p>
    </section>
  );
}

function ProfileCardFallback({ events }: { events: EventLogStore }) {
  // One line per time the fallback appears. The ref skips Strict Mode's
  // repeat of the mount effect.
  const logged = useRef(false);
  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    events.log("Suspense fallback: the profile card is gone while it loads", "warn");
  }, [events]);

  return (
    <div className="flex min-h-32 items-center justify-center gap-2 rounded-lg border border-dashed border-rule-strong bg-sunken p-4 text-sm text-ink-2">
      <Spinner />
      <p role="status">Loading the profile card…</p>
    </div>
  );
}

type BoundaryProps = { events: EventLogStore };

/** The fallback for catchError: receives the boundary's props, then the error info. */
function SettingsErrorFallback({ events }: BoundaryProps, { error, reset }: ErrorInfo) {
  const message = error instanceof Error ? error.message : String(error);
  return <SaveFailed message={message} onReset={reset} events={events} />;
}

/** An error boundary from Next.js, without writing a class component. */
const SettingsErrorBoundary = catchError(SettingsErrorFallback);

function SaveFailed({ message, onReset, events }: { message: string; onReset: () => void; events: EventLogStore }) {
  const logged = useRef(false);
  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    events.log("The save threw. The error boundary shows its fallback", "warn");
  }, [events]);

  return (
    <div role="alert" className="grid content-start gap-3 rounded-lg border border-danger/40 bg-danger-wash p-4">
      <p className="font-bold text-danger">Saving failed</p>
      <p className="text-sm text-ink">{message}</p>
      <div>
        <Button
          onClick={() => {
            events.log("Clicked “Back to the form”: reset() clears the error");
            onReset();
          }}
        >
          Back to the form
        </Button>
      </div>
    </div>
  );
}
