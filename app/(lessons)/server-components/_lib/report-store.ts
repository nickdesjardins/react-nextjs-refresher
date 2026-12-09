import "server-only";

/**
 * Server-side switch for the errors demo: "make the next report load fail".
 *
 * - armReportFailure() is called by a Server Action (./actions.ts).
 * - takeReportFailure() is called by the report loader (./data.ts) after
 *   `await io()`, so it never runs while the build prerenders the page or
 *   while a link prefetches it. It returns true once, then resets.
 *
 * The state lives in server memory, on globalThis: Server Actions and the
 * page render can load this module as separate instances, and globalThis is
 * the one object they share. Restarting the server resets it. Every visitor
 * of this server shares the one switch, which is fine for a local demo.
 */
type ReportSwitch = { failNextLoad: boolean };

const shared = globalThis as typeof globalThis & { __serverComponentsReportSwitch?: ReportSwitch };

function getSwitch(): ReportSwitch {
  shared.__serverComponentsReportSwitch ??= { failNextLoad: false };
  return shared.__serverComponentsReportSwitch;
}

/** Makes the next report load reject. */
export function armReportFailure(): void {
  getSwitch().failNextLoad = true;
}

/** True if the current load should fail. Consumes the armed failure, so the load after it succeeds. */
export function takeReportFailure(): boolean {
  const reportSwitch = getSwitch();
  const shouldFail = reportSwitch.failNextLoad;
  reportSwitch.failNextLoad = false;
  return shouldFail;
}
