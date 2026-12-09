"use client";

import { use, useEffect, useRef } from "react";
import type { WeeklyReport } from "../_lib/fixtures";
import { formatCount } from "../_lib/format";
import { ReportLogContext } from "./report-log-context";

/**
 * Errors demo: reads the report promise that the server started.
 *
 * use() suspends while the promise is pending. If the promise rejects, use()
 * throws the rejection, and the nearest error boundary above this component
 * (the catchError boundary in report-boundary.tsx) renders its fallback in
 * place of this subtree. No try/catch: use() must not be called inside one.
 */
export function ReportCard({ reportPromise }: { reportPromise: Promise<WeeklyReport> }) {
  const report = use(reportPromise);
  const log = use(ReportLogContext);
  const loggedReport = useRef<WeeklyReport | null>(null);

  useEffect(() => {
    // Strict Mode runs mount effects twice in development. The ref keeps the
    // log to one line per report object (a new promise brings a new object).
    if (loggedReport.current === report) return;
    loggedReport.current = report;
    log?.log(`The report rendered (${report.week})`, "success");
  }, [log, report]);

  return <ReportStats report={report} />;
}

/** The resolved report. Props only, so it renders without a promise. */
export function ReportStats({ report }: { report: WeeklyReport }) {
  const rows = [
    { label: "Downloads", value: formatCount(report.downloads) },
    { label: "Issues closed", value: formatCount(report.issuesClosed) },
    { label: "Pull requests merged", value: formatCount(report.pullRequestsMerged) },
  ];

  return (
    <section aria-label="Weekly report" className="rounded-lg border border-rule bg-paper p-3">
      <p className="text-sm font-bold text-ink">Weekly report, {report.week}</p>
      <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-3">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-xs text-ink-3">{row.label}</dt>
            <dd className="text-lg font-bold tabular-nums text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
