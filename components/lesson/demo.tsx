import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { FilePath } from "./file-path";

export type DemoKind = "client" | "server" | "mixed";

export type DemoProps = {
  title: string;
  /**
   * Where the demo's interesting code runs:
   * - "client": a Client Component ("use client") does the work in the browser
   * - "server": rendered entirely by Server Components
   * - "mixed":  server-rendered shell with client islands inside
   */
  kind: DemoKind;
  /** Repo-relative path(s) of the file(s) to read for this demo. */
  file?: string | string[];
  /** One line telling the reader what to do, e.g. "Click +3 twice". */
  instructions?: ReactNode;
  children: ReactNode;
  className?: string;
};

const KIND_LABEL: Record<DemoKind, string> = {
  client: "Client Component",
  server: "Server Component",
  mixed: "Server + Client",
};

const KIND_STYLE: Record<DemoKind, { frame: string; tag: string }> = {
  client: { frame: "border-client", tag: "bg-client-wash text-client-ink" },
  server: { frame: "border-server", tag: "bg-server-wash text-server" },
  mixed: {
    frame: "border-server",
    tag: "bg-[linear-gradient(90deg,var(--server-wash)_50%,var(--client-wash)_50%)] text-ink",
  },
};

/**
 * Framed live demo. The frame color says where the demo's code runs.
 *
 * Uses aria-label rather than aria-labelledby + an id on purpose: with Cache
 * Components, pages you navigate away from stay in the DOM (hidden by
 * <Activity>), so hard-coded ids could collide with a hidden page's ids.
 */
export function Demo({ title, kind, file, instructions, children, className }: DemoProps) {
  const files = file === undefined ? [] : Array.isArray(file) ? file : [file];
  const style = KIND_STYLE[kind];

  return (
    <section
      aria-label={`Demo: ${title}`}
      className={cx("my-7 min-w-0 rounded-xl border-[1.5px] bg-surface", style.frame, className)}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-rule px-4 py-3">
        <span className={cx("rounded-md px-2 py-0.5 text-xs font-bold", style.tag)}>
          {KIND_LABEL[kind]}
        </span>
        <h3 className="text-base font-bold leading-snug text-ink">{title}</h3>
      </header>
      {instructions ? <p className="px-4 pt-3 text-sm text-ink-2">{instructions}</p> : null}
      <div className="p-4">{children}</div>
      {files.length > 0 ? (
        <footer className="flex flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-rule px-4 py-2 text-xs text-ink-3">
          <span>Read the code:</span>
          {files.map((path) => (
            <FilePath key={path} path={path} />
          ))}
        </footer>
      ) : null}
    </section>
  );
}
