import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type CalloutTone = "note" | "gotcha" | "tip" | "rule";

// Notes and rules are neutral ink on purpose: blue and marigold mean
// "Server Component" and "Client Component" everywhere in this app.
const TONES: Record<CalloutTone, { label: string; className: string }> = {
  // bg-surface, not bg-sunken: inline code chips are sunken and would vanish.
  note: { label: "Note", className: "border-rule-strong bg-surface" },
  gotcha: { label: "Gotcha", className: "border-danger bg-danger-wash" },
  tip: { label: "Tip", className: "border-success bg-success-wash" },
  rule: { label: "Rule of thumb", className: "border-ink bg-surface" },
};

export type CalloutProps = {
  tone?: CalloutTone;
  /** Overrides the default lead word ("Note", "Gotcha", ...). */
  title?: string;
  children: ReactNode;
};

/** A short aside: a gotcha, a tip, a rule of thumb or a note. */
export function Callout({ tone = "note", title, children }: CalloutProps) {
  const { label, className } = TONES[tone];
  return (
    <aside className={cx("my-6 max-w-[68ch] rounded-r-lg border-l-4 px-4 py-3", className)}>
      <p className="font-bold text-ink">{title ?? label}</p>
      <div className="prose-lesson mt-1 text-[0.97rem]">{children}</div>
    </aside>
  );
}
