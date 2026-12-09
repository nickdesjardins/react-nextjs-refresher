"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Boundary } from "@/components/lesson/boundary";
import { Button } from "@/components/ui/button";
import { failNextReportLoad } from "../_lib/actions";
import { ReportBoundary } from "./report-boundary";
import { ReportLogContext } from "./report-log-context";

/**
 * Errors demo: the client shell around the server-rendered report.
 *
 * - The form calls a Server Action that arms a one-time failure and
 *   re-renders the route, so the next report promise rejects.
 * - <ReportBoundary> (catchError) wraps `children`: the <Suspense> and
 *   <ReportCard> that the server rendered. Children passed in from a Server
 *   Component stay server-rendered; this file never imports them.
 * - The event log sits outside the boundary, so it survives the failure.
 */
export function ReportPanel({ children }: { children: ReactNode }) {
  const events = useEventLogStore();

  async function armFailure() {
    events.log("Armed: the next server render rejects the report promise", "warn");
    await failNextReportLoad();
  }

  return (
    <div className="grid gap-4">
      <form action={armFailure} className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ArmFailureButton />
        <p className="text-sm text-ink-3">The switch lives in server memory. Restarting the server resets it.</p>
      </form>

      <Boundary kind="client" label="<ReportBoundary> (catchError)">
        <ReportLogContext value={events}>
          <ReportBoundary log={events}>{children}</ReportBoundary>
        </ReportLogContext>
      </Boundary>

      <EventLog store={events} title="Error boundary events" />
    </div>
  );
}

/** useFormStatus reads the <form> it is rendered inside, so the button is its own component. */
function ArmFailureButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="danger" disabled={pending}>
      {pending ? "Arming the failure…" : "Make the next load fail"}
    </Button>
  );
}
