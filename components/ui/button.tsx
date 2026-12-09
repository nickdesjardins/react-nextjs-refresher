import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

/**
 * `ComponentProps<"button">` includes `ref`. In React 19 `ref` is a regular
 * prop for function components, so spreading `...props` forwards it to the
 * <button> — no forwardRef wrapper needed.
 */
export type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
};

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-ink-2",
  secondary: "border border-rule-strong bg-surface text-ink hover:bg-sunken",
  ghost: "text-ink-2 hover:bg-sunken hover:text-ink",
  danger: "border border-danger/50 bg-danger-wash text-danger hover:border-danger",
};

// Minimum heights, not fixed ones: a long label wraps onto a second line on a
// narrow screen instead of spilling out of the button.
const SIZES: Record<Size, string> = {
  sm: "min-h-8 px-3 py-1 text-sm",
  md: "min-h-10 px-4 py-1.5 text-[0.95rem]",
};

/**
 * Shared button. No "use client": it has no state or effects, so it renders
 * on the server or the client depending on who imports it.
 */
export function Button({ variant = "secondary", size = "md", type = "button", className, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        // shrink-0 keeps labels intact in a row; max-w-full caps the button at its container's width.
        "inline-flex max-w-full shrink-0 items-center justify-center gap-2 rounded-md text-center font-semibold transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-55",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}
