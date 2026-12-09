import { Boundary } from "@/components/lesson/boundary";
import { Code } from "@/components/lesson/code";

/**
 * Server Component for /architecture/rendering#the-boundary, passed to the
 * <BoundaryReport> Client Component as `children`.
 *
 * Its owner is a Server Component (boundary-demo.tsx wrote the JSX), so it
 * renders on the server even though a Client Component is its parent. The
 * client receives the output below, never this function. process.version is
 * constant for the server process, so the read is predictable and the result
 * is part of the static shell.
 */
export function ServerFact() {
  return (
    <Boundary kind="server" label="<ServerFact> (server)" className="mt-2 p-2">
      <p>
        Rendered by <Code>ServerFact</Code> in Node.js <Code>{process.version}</Code>. The Client Component placed this
        output without importing the component.
      </p>
    </Boundary>
  );
}
