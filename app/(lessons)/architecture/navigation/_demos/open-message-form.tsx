"use client";

import { useActionState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { openMessage } from "../_lib/actions";
import { MESSAGE_ID_HINT, initialOpenMessageState } from "../_lib/open-message-types";

/**
 * redirect() from a Server Action (/architecture/navigation#imperative-navigation).
 *
 * The form posts to openMessage. A bad id comes back as state and shows
 * under the field. A good id never returns: the action calls redirect(),
 * and the router follows it with a client navigation to the message page.
 * isPending stays true until that navigation is done.
 */
export function OpenMessageForm() {
  const [state, formAction, isPending] = useActionState(openMessage, initialOpenMessageState);
  const inputId = useId();
  const { hintId, errorId } = fieldDescriptionIds(inputId);
  const error = state.error ?? undefined;

  return (
    <form action={formAction} className="grid max-w-md gap-3">
      <Field label="Message number" htmlFor={inputId} hint={MESSAGE_ID_HINT} error={error}>
        <Input
          id={inputId}
          name="id"
          inputMode="numeric"
          autoComplete="off"
          defaultValue={state.value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hintId}
        />
      </Field>
      <div>
        <Button type="submit" variant="primary" disabled={isPending}>
          {isPending ? "Opening…" : "Open the message"}
        </Button>
      </div>
    </form>
  );
}
