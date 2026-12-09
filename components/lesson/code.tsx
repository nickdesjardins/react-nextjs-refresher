import type { ReactNode } from "react";

/** Inline code inside prose, e.g. <Code>useState</Code>. */
export function Code({ children }: { children: ReactNode }) {
  return <code className="inline-code">{children}</code>;
}
