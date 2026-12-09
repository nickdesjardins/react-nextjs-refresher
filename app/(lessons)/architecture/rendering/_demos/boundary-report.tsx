"use client";

import { Suspense, use, useActionState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { utcTime, type Greeting, type PingResult } from "../_lib/rendering-types";

export type BoundaryReportProps = {
  sentDate: Date;
  lessonTitles: Map<string, string>;
  bigNumber: bigint;
  /** Created on the server and passed here still pending. */
  greeting: Promise<Greeting>;
  /**
   * A Server Action. The name ends in "Action" on purpose: the Next.js
   * TypeScript plugin flags other function-typed props on Client Components,
   * because a Server Function's type looks like any other function's.
   */
  pingAction: (previous: PingResult | null, formData: FormData) => Promise<PingResult>;
  /** Server-rendered JSX. This component places it but never imports it. */
  children: ReactNode;
};

/**
 * Client Component for /architecture/rendering#the-boundary.
 *
 * It receives one prop of each kind a Server Component can send and checks,
 * while it renders, what actually arrived. React serialized every prop into
 * the RSC payload on the server and rebuilt it here: the Date is a Date, the
 * Map is a Map, the promise is still a promise and the action is a reference
 * that runs on the server when called.
 */
export function BoundaryReport({ sentDate, lessonTitles, bigNumber, greeting, pingAction, children }: BoundaryReportProps) {
  const [pingResult, formAction, isPinging] = useActionState(pingAction, null);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-136 border-collapse text-left text-sm">
        <caption className="pb-3 text-left text-ink-2">
          Each check below runs inside this Client Component as it renders.
        </caption>
        <thead>
          <tr className="border-b border-rule-strong">
            <th scope="col" className="py-2 pr-4 font-semibold text-ink">
              Prop and what the server sent
            </th>
            <th scope="col" className="py-2 pr-4 font-semibold text-ink">
              Check in the Client Component
            </th>
            <th scope="col" className="py-2 font-semibold text-ink">
              Result
            </th>
          </tr>
        </thead>
        <tbody className="align-top">
          <Row prop="sentDate" sent="a Date" check="sentDate instanceof Date">
            <span className="font-mono">{String(sentDate instanceof Date)}</span>, {sentDate.toISOString()}
          </Row>
          <Row prop="lessonTitles" sent="a Map" check="lessonTitles instanceof Map">
            <span className="font-mono">{String(lessonTitles instanceof Map)}</span>, {lessonTitles.size} entries,
            including “{lessonTitles.get("the-boundary")}”
          </Row>
          <Row prop="bigNumber" sent="a BigInt" check="typeof bigNumber">
            <span className="font-mono">{typeof bigNumber}</span>, {bigNumber.toString()}
          </Row>
          <Row prop="greeting" sent="a pending promise" check="use(greeting)">
            <Suspense fallback={<span className="text-ink-3">Waiting for the promise…</span>}>
              <GreetingValue greeting={greeting} />
            </Suspense>
          </Row>
          <Row prop="children" sent="JSX rendered by a Server Component" check="{children}">
            {children}
          </Row>
          <Row prop="pingAction" sent="a Server Action" check="<form action={formAction}>">
            <form action={formAction} className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Button type="submit" size="sm">
                Call the Server Action
              </Button>
              <output className="text-ink-2">
                {isPinging
                  ? "Running on the server…"
                  : pingResult
                    ? `Ran in Node.js ${pingResult.nodeVersion} at ${utcTime(pingResult.ranAt)}`
                    : "Not called yet"}
              </output>
            </form>
          </Row>
        </tbody>
      </table>
    </div>
  );
}

function Row({ prop, sent, check, children }: { prop: string; sent: string; check: string; children: ReactNode }) {
  return (
    <tr className="border-b border-rule">
      <th scope="row" className="py-2.5 pr-4 font-normal">
        <code className="inline-code">{prop}</code>
        <span className="mt-1 block text-ink-3">{sent}</span>
      </th>
      <td className="py-2.5 pr-4">
        <code className="inline-code">{check}</code>
      </td>
      <td className="py-2.5 text-ink-2">{children}</td>
    </tr>
  );
}

/**
 * Reads the promise with use(). It suspends until the server resolves it;
 * the nearest <Suspense> above shows its fallback meanwhile. The promise is
 * stable because the Server Component created it: a promise created during
 * a Client Component's render would be a new one on every render.
 */
function GreetingValue({ greeting }: { greeting: Promise<Greeting> }) {
  const { text, resolvedAt } = use(greeting);
  return (
    <span>
      “{text}”, resolved on the server at {utcTime(resolvedAt)}
    </span>
  );
}
