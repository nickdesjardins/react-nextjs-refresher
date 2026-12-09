import type { ReactNode } from "react";

export type FieldProps = {
  label: string;
  /** id of the control inside; also used to derive the hint/error ids. */
  htmlFor: string;
  hint?: ReactNode;
  /** Validation message. When set, render the control with aria-invalid. */
  error?: string;
  children: ReactNode;
};

/** ids to put on the control's `aria-describedby`. */
export function fieldDescriptionIds(htmlFor: string) {
  return { hintId: `${htmlFor}-hint`, errorId: `${htmlFor}-error` };
}

/**
 * Label + control + hint/error. Pair the control with:
 *   aria-invalid={Boolean(error)}
 *   aria-describedby={error ? errorId : hintId}
 */
export function Field({ label, htmlFor, hint, error, children }: FieldProps) {
  const { hintId, errorId } = fieldDescriptionIds(htmlFor);
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={errorId} className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-sm text-ink-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
