import { Suspense } from "react";
import { getWeeklyReport } from "../_lib/data";
import { ReportCard } from "../_demos/report-card";
import { ReportPanel } from "../_demos/report-panel";
import { PanelSkeleton } from "./panel-skeleton";

/**
 * Errors demo, server half (Server Component).
 *
 * Starts the report query without awaiting it and passes the promise to
 * <ReportCard>, a Client Component that unwraps it with use(). The promise
 * streams to the browser. When it rejects, use() throws there, and the
 * catchError boundary inside <ReportPanel> takes over.
 *
 * This component runs again on every request, on retry() and on the Server
 * Action's refresh(), so each of those creates a new promise.
 */
export function ReportDemo() {
  const reportPromise = getWeeklyReport();

  return (
    <ReportPanel>
      <Suspense fallback={<PanelSkeleton label="Loading the weekly report" lines={2} />}>
        <ReportCard reportPromise={reportPromise} />
      </Suspense>
    </ReportPanel>
  );
}
