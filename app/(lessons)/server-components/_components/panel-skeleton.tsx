import { cx } from "@/lib/cx";

/**
 * Suspense fallback shared by the demos on this page.
 *
 * A fallback is part of the static shell, so it must be deterministic: no
 * time, no randomness, no request data. It reserves roughly the height of the
 * content it stands in for, so nothing jumps when the content streams in.
 * The bars are decorative; screen readers hear the label through role="status".
 */
export function PanelSkeleton({ label, lines = 3, className }: { label: string; lines?: number; className?: string }) {
  return (
    <div role="status" className={cx("grid gap-2 rounded-lg border border-dashed border-rule bg-paper p-3", className)}>
      <span className="text-sm text-ink-3">{label}</span>
      {Array.from({ length: lines }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={cx("block h-3 rounded bg-sunken", index === lines - 1 ? "w-2/3" : "w-full")}
        />
      ))}
    </div>
  );
}
