import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";

export type SwitchProps = Omit<ComponentProps<"input">, "type" | "role"> & {
  label: ReactNode;
};

/**
 * An on/off toggle built on a native checkbox (role="switch"), so keyboard
 * and screen-reader support come for free. Controlled or uncontrolled, like
 * any checkbox: pass `checked` + `onChange`, or `defaultChecked`.
 */
export function Switch({ label, className, ...props }: SwitchProps) {
  return (
    <label className={cx("inline-flex cursor-pointer select-none items-center gap-2.5 text-sm text-ink-2", className)}>
      <input type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span
        aria-hidden="true"
        className={cx(
          "relative inline-block h-5 w-9 shrink-0 rounded-full border border-rule-strong bg-sunken transition-colors",
          "after:absolute after:left-0.5 after:top-0.5 after:size-3.5 after:rounded-full after:bg-ink-3 after:transition-transform",
          // Ink, not blue, when on: blue is reserved for "Server Component".
          "peer-checked:border-ink peer-checked:bg-ink peer-checked:after:translate-x-4 peer-checked:after:bg-paper",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
        )}
      />
      <span>{label}</span>
    </label>
  );
}
