"use server";

import { refresh } from "next/cache";
import { armReportFailure } from "./report-store";

/**
 * Server Actions for /server-components. A "use server" file may export only
 * async functions; each one becomes an endpoint the browser can call.
 */

/**
 * Errors demo: arms a one-time failure of the report loader, then re-renders
 * the current route. refresh() reruns the route's request-time work without
 * touching server caches, so the response carries a new report promise, and
 * that promise rejects.
 *
 * Actions are public endpoints. This one takes no input, so there is nothing
 * to validate; an action that reads FormData must validate it here.
 */
export async function failNextReportLoad(): Promise<void> {
  armReportFailure();
  refresh();
}
