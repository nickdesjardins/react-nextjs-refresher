import { createContext } from "react";
import type { EventLogStore } from "@/components/demo/event-log";

/**
 * Lets <ReportCard>, which the server places inside the error boundary, log
 * to the event log that <ReportPanel> owns. A hooks-and-context module needs
 * no "use client": only Client Components import it.
 */
export const ReportLogContext = createContext<EventLogStore | null>(null);
