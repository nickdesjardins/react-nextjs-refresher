import { Suspense } from "react";
import { cacheLife, io } from "next/cache";
import { Badge } from "@/components/ui/badge";
import { utcTime } from "../_lib/rendering-types";

/**
 * Server Components for /architecture/rendering#static-shell.
 *
 * <ShellDemo> holds the three ingredients of a static shell:
 * - static JSX (the table itself), finished during the prerender;
 * - cached output (<ShellStamp>), filled during the prerender and reused;
 * - a Suspense fallback, shipped in the shell while <RequestStamp> renders
 *   per request and streams in.
 */
export function ShellDemo() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-120 border-collapse text-left text-sm">
        <caption className="pb-3 text-left text-ink-2">Three parts of one page, and when each one renders.</caption>
        <thead>
          <tr className="border-b border-rule-strong">
            <th scope="col" className="py-2 pr-4 font-semibold text-ink">
              Part
            </th>
            <th scope="col" className="py-2 pr-4 font-semibold text-ink">
              Renders
            </th>
            <th scope="col" className="py-2 font-semibold text-ink">
              Value
            </th>
          </tr>
        </thead>
        <tbody className="align-top">
          <tr className="border-b border-rule">
            <th scope="row" className="py-2.5 pr-4 font-normal">
              Static JSX: this table
            </th>
            <td className="py-2.5 pr-4 text-ink-2">During the prerender</td>
            <td className="py-2.5">
              <Badge>in the shell</Badge>
            </td>
          </tr>
          <tr className="border-b border-rule">
            <th scope="row" className="py-2.5 pr-4 font-normal">
              Cached output: <code className="inline-code">{"<ShellStamp>"}</code>
            </th>
            <td className="py-2.5 pr-4 text-ink-2">When its cache entry is filled</td>
            <td className="py-2.5">
              <ShellStamp />
            </td>
          </tr>
          <tr className="border-b border-rule">
            <th scope="row" className="py-2.5 pr-4 font-normal">
              Request-time hole: <code className="inline-code">{"<RequestStamp>"}</code>
            </th>
            <td className="py-2.5 pr-4 text-ink-2">On every request, after await io()</td>
            <td className="py-2.5">
              {/* The fallback is part of the shell, so it must be deterministic. */}
              <Suspense fallback={<span className="text-ink-3">Waiting for this request…</span>}>
                <RequestStamp />
              </Suspense>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/**
 * UI-level caching: the whole component's output is cached. new Date() is
 * allowed inside "use cache": it runs once, when the entry is filled, and the
 * result is reused. cacheLife("max") revalidates after 30 days. There is no
 * cacheTag, so updateTag("rendering:snapshot") in the caching lesson leaves
 * this entry alone.
 */
async function ShellStamp() {
  "use cache";
  cacheLife("max");

  const builtAt = new Date().toISOString();
  return (
    <span className="flex flex-wrap items-center gap-2">
      <time dateTime={builtAt} className="font-mono text-ink">
        {utcTime(builtAt)}
      </time>
      <Badge>cached, in the shell</Badge>
    </span>
  );
}

/**
 * Request time: during the prerender, io() never resolves, so this component
 * suspends and the Suspense fallback above goes into the shell instead. On a
 * real request io() resolves at once and everything below runs per request.
 */
async function RequestStamp() {
  await io();

  const renderedAt = new Date().toISOString();
  return (
    <span className="flex flex-wrap items-center gap-2">
      <time dateTime={renderedAt} className="font-mono text-ink">
        {utcTime(renderedAt)}
      </time>
      <Badge>streamed for this request</Badge>
    </span>
  );
}
