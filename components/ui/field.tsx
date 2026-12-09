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
 *
 * The error paragraph has role="alert", so screen readers announce it as soon
 * as it appears, when sighted readers see the red text. aria-describedby alone
 * is read only when the control gets focus. The two paragraphs have different
 * keys: without them React would reuse the hint's <p> for the error, and
 * screen readers announce a newly added alert more reliably than a role added
 * to an existing element.
 *
 * grid-cols-1 makes the column minmax(0, 1fr), so a long unbroken value echoed
 * in an error can't widen the field past its container.
 */
export function Field({ label, htmlFor, hint, error, children }: FieldProps) {
  const { hintId, errorId } = fieldDescriptionIds(htmlFor);
  return (
    <div className="grid grid-cols-1 gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p key="error" id={errorId} role="alert" className="break-words text-sm font-semibold text-danger">
          {error}
        </p>
      ) : hint ? (
        <p key="hint" id={hintId} className="break-words text-sm text-ink-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
