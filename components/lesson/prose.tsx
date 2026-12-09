import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Long-form explanation text with a capped line length. */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("prose-lesson", className)}>{children}</div>;
}
