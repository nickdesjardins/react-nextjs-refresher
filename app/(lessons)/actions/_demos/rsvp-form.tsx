"use client";

import { useActionState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cx } from "@/lib/cx";
import { submitRsvp } from "../_lib/actions";
import { MAX_SEATS, initialRsvpState } from "../_lib/rsvp-types";

/**
 * Live demo for /actions#use-action-state. A Client Component, because
 * useActionState is a hook.
 *
 * useActionState(submitRsvp, initialRsvpState) gives three things:
 * - `state`: whatever the Server Action returned last (errors, echoed values, a message)
 * - `formAction`: pass it to <form action>; React calls submitRsvp(state, formData)
 * - `isPending`: true while the action runs
 *
 * noValidate turns off the browser's own checks so you can see the server's
 * answers. In a real form, keep the HTML attributes as a first pass.
 *
 * Other visitors can see the names this form saves, so the hints ask for
 * made-up details, and autoComplete="off" asks the browser not to offer saved
 * ones. It's only a request: some browsers still offer them. A form that asks
 * for the user's own details should keep autoComplete="name" and
 * autoComplete="email", so the browser can fill them in.
 */
export function RsvpForm() {
  const [state, formAction, isPending] = useActionState(submitRsvp, initialRsvpState);
  const nameId = useId();
  const emailId = useId();
  const seatsId = useId();
  const name = fieldDescriptionIds(nameId);
  const email = fieldDescriptionIds(emailId);
  const seats = fieldDescriptionIds(seatsId);

  return (
    <form action={formAction} noValidate aria-busy={isPending} className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Name"
          htmlFor={nameId}
          hint="At least 2 characters. Other visitors can see it, so make one up."
          error={state.errors.name}
        >
          <Input
            id={nameId}
            name="name"
            autoComplete="off"
            defaultValue={state.values.name}
            aria-invalid={Boolean(state.errors.name)}
            aria-describedby={state.errors.name ? name.errorId : name.hintId}
          />
        </Field>
        <Field
          label="Email"
          htmlFor={emailId}
          hint="ada@example.com has already replied: try it. Use a made-up address."
          error={state.errors.email}
        >
          <Input
            id={emailId}
            name="email"
            type="email"
            autoComplete="off"
            defaultValue={state.values.email}
            aria-invalid={Boolean(state.errors.email)}
            aria-describedby={state.errors.email ? email.errorId : email.hintId}
          />
        </Field>
      </div>
      <div className="max-w-48">
        <Field label="Seats" htmlFor={seatsId} hint={`Including you, 1 to ${MAX_SEATS}.`} error={state.errors.seats}>
          <Input
            id={seatsId}
            name="seats"
            type="number"
            inputMode="numeric"
            defaultValue={state.values.seats}
            aria-invalid={Boolean(state.errors.seats)}
            aria-describedby={state.errors.seats ? seats.errorId : seats.hintId}
          />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? <Spinner /> : null}
          {isPending ? "Sending your reply…" : "Send reply"}
        </Button>
        <p
          role="status"
          className={cx(
            "min-w-0 break-words text-sm font-semibold",
            state.status === "saved" && "text-success",
            state.status === "invalid" && "text-danger",
          )}
        >
          {isPending ? "" : state.message}
        </p>
      </div>
    </form>
  );
}
