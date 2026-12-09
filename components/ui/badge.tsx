import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type BadgeTone = "neutral" | "server" | "client" | "success" | "danger";

const TONES: Record<BadgeTone, string> = {
  neutral: "border-rule bg-sunken text-ink-2",
  server: "border-server/40 bg-server-wash text-server",
  client: "border-client/50 bg-client-wash text-client-ink",
  success: "border-success/40 bg-success-wash text-success",
  danger: "border-danger/40 bg-danger-wash text-danger",
};

/** Small status label, e.g. "pending", "cached", "stale". */
export function Badge({ tone = "neutral", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold leading-5",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
