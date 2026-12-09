import { cx } from "@/lib/cx";
import { dedent } from "@/lib/dedent";
import { highlight, type CodeLang } from "@/lib/highlight";

export type CodeBlockProps = {
  code: string;
  lang?: CodeLang;
  /** Optional caption, usually a file name. */
  title?: string;
  /** "then" renders the faded style used for outdated patterns. */
  era?: "then" | "now";
  className?: string;
};

/**
 * Async Server Component: highlights `code` on the server and renders HTML.
 *
 * - No "use client": this component (and Shiki) never reach the browser.
 * - Being `async` is only possible because it is a Server Component.
 * - Client Components cannot import it, but they can receive a rendered
 *   <CodeBlock /> as a prop or as children (see components/site/then-now-switch.tsx).
 */
export async function CodeBlock({ code, lang = "tsx", title, era, className }: CodeBlockProps) {
  const html = await highlight(dedent(code), lang);

  return (
    <figure
      data-era={era}
      className={cx(
        "code-frame min-w-0 overflow-hidden rounded-lg border",
        era === "then"
          ? "border-dashed border-rule-strong bg-[var(--code-then-bg)]"
          : "border-rule bg-[var(--code-bg)]",
        className,
      )}
    >
      {title ? (
        <figcaption className="border-b border-rule px-4 py-2 font-mono text-xs text-ink-3">
          {title}
        </figcaption>
      ) : null}
      {/* Shiki escapes the source text, so the generated HTML is safe to inject. */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
