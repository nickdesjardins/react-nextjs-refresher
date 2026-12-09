import type { ReactNode } from "react";

export type BoundaryProps = {
  kind: "server" | "client";
  /** Label shown on the outline, usually the component name, e.g. "<LikeButton>". */
  label?: string;
  className?: string;
  children: ReactNode;
};

/**
 * Marks a region of a demo as server- or client-rendered. When "Outline
 * components" is on (header toggle), CSS outlines the region and prints the
 * label. This is a plain wrapper <div>: it adds no JavaScript and can wrap
 * both Server and Client Components.
 */
export function Boundary({ kind, label, className, children }: BoundaryProps) {
  return (
    <div
      data-boundary={kind}
      data-boundary-label={label ?? (kind === "client" ? "Client" : "Server")}
      className={className}
    >
      {children}
    </div>
  );
}
