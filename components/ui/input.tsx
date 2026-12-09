import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

const FIELD_CLASSES =
  "w-full rounded-md border border-rule-strong bg-surface px-3 text-ink placeholder:text-ink-3 " +
  "focus-visible:border-ink aria-[invalid=true]:border-danger disabled:opacity-60";

/** Text input. `ref` arrives as a regular prop (React 19) and is spread through. */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cx(FIELD_CLASSES, "h-10", className)} {...props} />;
}

/** Multi-line text input with the same styling as <Input>. */
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cx(FIELD_CLASSES, "min-h-24 py-2 leading-relaxed", className)} {...props} />;
}
