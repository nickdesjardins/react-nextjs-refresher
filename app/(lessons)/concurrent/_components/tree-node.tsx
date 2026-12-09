import type { ReactNode } from "react";
import { Boundary } from "@/components/lesson/boundary";
import { cx } from "@/lib/cx";
import { formatTemperature, type Units } from "../_lib/units";

/**
 * Boxes for the component-tree diagram in /concurrent#context.
 *
 * No "use client" and no hooks, like components/ui: it renders wherever it is
 * imported. The Server Components in ./weather-panel.tsx render it on the
 * server; the Client Components in ../_demos render it in the browser.
 */

export type TreeProp = {
  name: string;
  /** True when the component only hands the prop down to a child. */
  passedThrough?: boolean;
};

export type TreeNodeProps = {
  /** Component name, without angle brackets. */
  name: string;
  kind: "server" | "client";
  props?: readonly TreeProp[];
  /** One line about the component, e.g. what it reads. */
  note?: ReactNode;
  /** A <CommitCounter />. Client components only: Server Components never re-render in the browser. */
  counter?: ReactNode;
  children?: ReactNode;
};

export function TreeNode({ name, kind, props = [], note, counter, children }: TreeNodeProps) {
  const tag = `<${name}>`;
  return (
    <Boundary
      kind={kind}
      label={`${tag} (${kind})`}
      className="min-w-0 rounded-lg border border-rule bg-surface px-3 py-2.5 sm:px-4"
    >
      <div role="group" aria-label={tag}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <code className="font-mono text-sm font-bold text-ink">{tag}</code>
          <span className="text-xs text-ink-3">{kind === "server" ? "Server Component" : "Client Component"}</span>
          {counter}
        </div>
        <p className="mt-1 text-sm text-ink-2">
          {props.length === 0 ? (
            "No props"
          ) : (
            <>
              Props:{" "}
              {props.map((prop, index) => (
                <span key={prop.name}>
                  {index > 0 ? ", " : null}
                  <code
                    className={cx("inline-code", prop.passedThrough && "border border-dashed border-rule-strong")}
                  >
                    {prop.name}
                  </code>
                  {prop.passedThrough ? <span className="text-ink-3"> (only passed on)</span> : null}
                </span>
              ))}
            </>
          )}
        </p>
        {note ? <p className="text-sm text-ink-3">{note}</p> : null}
        {children ? <div className="mt-5 grid gap-5">{children}</div> : null}
      </div>
    </Boundary>
  );
}

/** The leaf's output. Shared by the prop-drilling and the context versions. */
export function TemperatureReading({ celsius, units }: { celsius: number; units: Units }) {
  return (
    <output aria-label="Temperature in Lisbon" className="text-3xl font-extrabold tabular-nums text-ink">
      {formatTemperature(celsius, units)}
    </output>
  );
}
