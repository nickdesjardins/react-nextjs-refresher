import type { ReactNode } from "react";

export type LessonProps = {
  /** Anchor id, must match the lesson id in the module registry (lib/modules). */
  id: string;
  /** Position in the module's learning path (from the registry). */
  number: number;
  title: string;
  children: ReactNode;
};

/**
 * One numbered lesson inside a module page. Lessons are a sequence, so the
 * number hangs in the left margin on wide screens, like a textbook.
 *
 * Usage: <Lesson {...lessonProps(page, "state-snapshots")}>...</Lesson>
 */
export function Lesson({ id, number, title, children }: LessonProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative mt-16 border-t border-rule pt-10">
      <h2
        id={`${id}-title`}
        className="flex items-baseline gap-3 text-[1.75rem] font-bold leading-tight tracking-[-0.015em] text-ink"
      >
        <span
          aria-hidden="true"
          className="font-light tabular-nums text-ink-3 xl:absolute xl:-left-16 xl:w-12 xl:text-right"
        >
          {number}
        </span>
        <span className="sr-only">Lesson {number}: </span>
        <span>{title}</span>
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}
