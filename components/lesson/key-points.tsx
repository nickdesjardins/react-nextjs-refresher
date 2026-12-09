import type { ReactNode } from "react";

/**
 * A short list of observable outcomes to look for in a demo.
 * Pass <li> elements as children.
 */
export function KeyPoints({ title = "What to notice", children }: { title?: string; children: ReactNode }) {
  return (
    <div className="my-6 max-w-[68ch]">
      <p className="font-bold text-ink">{title}</p>
      <ul className="prose-lesson mt-2 list-disc pl-5">{children}</ul>
    </div>
  );
}
