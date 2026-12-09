import type { ReactNode } from "react";
import type { CodeLang } from "@/lib/highlight";
import { CodeBlock } from "./code-block";

export type ThenVsNowSide = {
  /** Short description of the pattern, e.g. "forwardRef wrapper (React 16–18)". */
  label: string;
  code: string;
  lang?: CodeLang;
  /** Optional sentence under the code. */
  note?: ReactNode;
};

export type ThenVsNowProps = {
  /** Optional heading for the comparison. */
  title?: string;
  then: ThenVsNowSide;
  now: ThenVsNowSide;
  /** Explanation of what changed and why (rendered as prose under the panels). */
  children?: ReactNode;
};

/**
 * Side-by-side comparison of an older pattern and its modern replacement.
 * Server Component: both panels are highlighted on the server.
 */
export function ThenVsNow({ title, then, now, children }: ThenVsNowProps) {
  return (
    <section aria-label={title ?? `Then: ${then.label}. Now: ${now.label}`} className="my-8">
      {title ? <h3 className="mb-3 text-lg font-bold text-ink">{title}</h3> : null}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-2 text-sm text-ink-3">
            <span className="mr-2 font-bold text-ink-2">Then</span>
            {then.label}
          </p>
          <CodeBlock code={then.code} lang={then.lang} era="then" />
          {then.note ? <p className="mt-2 text-sm text-ink-3">{then.note}</p> : null}
        </div>
        <div className="min-w-0">
          <p className="mb-2 text-sm text-ink-2">
            <span className="mr-2 font-bold text-ink">Now</span>
            {now.label}
          </p>
          <CodeBlock code={now.code} lang={now.lang} era="now" />
          {now.note ? <p className="mt-2 text-sm text-ink-2">{now.note}</p> : null}
        </div>
      </div>
      {children ? <div className="prose-lesson mt-4 text-[0.98rem]">{children}</div> : null}
    </section>
  );
}
