import { Boundary } from "@/components/lesson/boundary";
import { architectureModule, getPage } from "@/lib/modules";
import { BoundaryReport } from "../_demos/boundary-report";
import { pingServer } from "../_lib/actions";
import { getGreeting } from "../_lib/server-data";
import { ServerFact } from "./server-fact";

const page = getPage(architectureModule, "/architecture/rendering");

/** A fixed date: `new Date(value)` with an argument is deterministic, so it is fine during the prerender. */
const SENT_DATE = "2026-12-09T12:00:00.000Z";

/**
 * Server Component for /architecture/rendering#the-boundary.
 *
 * Builds one prop of each serializable kind and hands them to a Client
 * Component. React serializes them into the RSC payload:
 * - Date, Map and BigInt arrive as real instances, unlike JSON.
 * - The promise is passed without `await`: it crosses pending and resolves
 *   in the browser through use(), inside a <Suspense> boundary.
 * - pingServer comes from a "use server" file, so it crosses as a reference.
 * - <ServerFact /> is rendered here, on the server, and arrives as output.
 *
 * A plain function here, such as `onPing={() => {}}`, would throw while
 * rendering: functions can cross only when marked with "use server".
 */
export function BoundaryDemo() {
  const greeting = getGreeting(); // started here, not awaited

  return (
    <Boundary kind="client" label="<BoundaryReport> (client)" className="p-3">
      <BoundaryReport
        sentDate={new Date(SENT_DATE)}
        lessonTitles={new Map(page.lessons.map((lesson) => [lesson.id, lesson.title]))}
        bigNumber={BigInt("9007199254740993")}
        greeting={greeting}
        pingAction={pingServer}
      >
        <ServerFact />
      </BoundaryReport>
    </Boundary>
  );
}
