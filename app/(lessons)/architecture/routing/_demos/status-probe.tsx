"use client";

import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { describeResult, hasNoindex, type ProbeResult, type ProbeTarget } from "../_lib/status";

async function probe(href: string): Promise<ProbeResult> {
  try {
    const response = await fetch(href, { cache: "no-store" });
    const html = await response.text();
    return { href, status: response.status, noindex: hasNoindex(html) };
  } catch {
    return { href, error: "The request failed." };
  }
}

/**
 * Requests a few addresses from the browser and reports each HTTP status and
 * whether the HTML carries a noindex robots tag.
 *
 * A Client Component because the point is what a browser receives: it calls
 * fetch() in a click handler, like a crawler or a link checker would, and
 * reads the real response. Nothing is simulated.
 */
export function StatusProbe({ targets }: { targets: ProbeTarget[] }) {
  const [results, setResults] = useState<ProbeResult[] | null>(null);
  const [isPending, startTransition] = useTransition();

  function checkAll() {
    startTransition(async () => {
      const next = await Promise.all(targets.map((target) => probe(target.href)));
      startTransition(() => setResults(next));
    });
  }

  const resultFor = (href: string) => results?.find((result) => result.href === href);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={checkAll} disabled={isPending}>
          Check the HTTP status of each address
        </Button>
        {isPending ? <span className="text-sm text-ink-3">Requesting…</span> : null}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-rule text-ink-3">
              <th scope="col" className="py-2 pr-4 font-semibold">
                Address
              </th>
              <th scope="col" className="py-2 pr-4 font-semibold">
                Status
              </th>
              <th scope="col" className="py-2 font-semibold">
                Robots tag
              </th>
            </tr>
          </thead>
          <tbody>
            {targets.map((target) => {
              const result = resultFor(target.href);
              return (
                <tr key={target.href} className="border-b border-rule last:border-b-0">
                  <th scope="row" className="py-2 pr-4 align-top font-normal">
                    <span className="block font-semibold text-ink">{target.label}</span>
                    <span className="block break-all font-mono text-xs text-ink-3">{target.href}</span>
                  </th>
                  <td className="py-2 pr-4 align-top">
                    {!result ? (
                      <span className="text-ink-3">Not checked</span>
                    ) : "error" in result ? (
                      <Badge tone="danger">Failed</Badge>
                    ) : (
                      <Badge>{result.status}</Badge>
                    )}
                  </td>
                  <td className="py-2 align-top">
                    {result && !("error" in result) ? (
                      <span className="font-mono text-xs text-ink-2">{result.noindex ? "noindex" : "none"}</span>
                    ) : (
                      <span className="text-ink-3">Not checked</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <output className="text-sm text-ink-2">
        {results
          ? targets
              .map((target, index) => describeResult(target, results[index]))
              .join(" ")
          : ""}
      </output>
    </div>
  );
}
