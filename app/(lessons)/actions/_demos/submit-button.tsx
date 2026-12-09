"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type SubmitButtonProps = {
  children: ReactNode;
  /** Label shown while the form's action runs, e.g. "Posting…". */
  pendingLabel: string;
  /** Name of the field whose submitted value is shown while sending. */
  previewField: string;
};

/**
 * Reusable submit button for /actions#use-form-status.
 *
 * useFormStatus() reads the status of the <form> this component is rendered
 * inside, so the form passes it no pending prop. It needs "use client" because
 * it calls a hook. The form around it can be a Server Component.
 */
export function SubmitButton({ children, pendingLabel, previewField }: SubmitButtonProps) {
  const { pending, data } = useFormStatus();
  // `data` is the FormData being submitted, or null when the form is idle.
  const preview = pending ? data.get(previewField) : null;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Button type="submit" variant="primary" disabled={pending}>
        {pending ? <Spinner /> : null}
        {pending ? pendingLabel : children}
      </Button>
      <span aria-live="polite" className="min-w-0 break-words text-sm text-ink-2">
        {typeof preview === "string" ? `Sending “${preview}”` : ""}
      </span>
    </div>
  );
}
