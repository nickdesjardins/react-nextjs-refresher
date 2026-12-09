import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Greeting, PingResult } from "../_lib/rendering-types";
import { BoundaryReport } from "./boundary-report";

const GREETING: Greeting = { text: "Hello from a test", resolvedAt: "2026-12-09T12:00:01.250Z" };
const PING: PingResult = { nodeVersion: "v24.0.0", ranAt: "2026-12-09T12:00:02.500Z" };

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

/** Renders the report the way BoundaryDemo does, with test doubles for the server values. */
async function renderReport({
  greeting = Promise.resolve(GREETING),
  pingAction = vi.fn(async (): Promise<PingResult> => PING),
}: {
  greeting?: Promise<Greeting>;
  pingAction?: (previous: PingResult | null, formData: FormData) => Promise<PingResult>;
} = {}) {
  // The greeting row suspends on use(), so render inside an awaited act().
  await act(async () => {
    render(
      <BoundaryReport
        sentDate={new Date("2026-12-09T12:00:00.000Z")}
        lessonTitles={
          new Map([
            ["server-by-default", "Server by default"],
            ["the-boundary", "What can cross"],
          ])
        }
        bigNumber={BigInt("9007199254740993")}
        greeting={greeting}
        pingAction={pingAction}
      >
        <p>Rendered by a Server Component</p>
      </BoundaryReport>,
    );
  });
  return { pingAction };
}

function row(name: RegExp) {
  return screen.getByRole("row", { name });
}

describe("BoundaryReport", () => {
  it("reports the Date, Map and BigInt as their real types, and renders the children", async () => {
    await renderReport();

    expect(row(/sentDate/)).toHaveTextContent("true, 2026-12-09T12:00:00.000Z");
    expect(row(/lessonTitles/)).toHaveTextContent("true, 2 entries, including “What can cross”");
    // 2^53 + 1 survives as a bigint; a JSON number would have rounded it.
    expect(row(/bigNumber/)).toHaveTextContent("bigint, 9007199254740993");
    expect(within(row(/children/)).getByText("Rendered by a Server Component")).toBeInTheDocument();
  });

  it("shows a fallback until the promise resolves, then its value", async () => {
    const greeting = deferred<Greeting>();
    await renderReport({ greeting: greeting.promise });
    expect(within(row(/greeting/)).getByText("Waiting for the promise…")).toBeInTheDocument();

    await act(async () => greeting.resolve(GREETING));

    expect(
      await within(row(/greeting/)).findByText("“Hello from a test”, resolved on the server at 12:00:01.250 UTC"),
    ).toBeInTheDocument();
  });

  it("calls the action through the form and shows its result", async () => {
    const user = userEvent.setup();
    const result = deferred<PingResult>();
    const pingAction = vi.fn<(previous: PingResult | null, formData: FormData) => Promise<PingResult>>(
      () => result.promise,
    );
    await renderReport({ pingAction });
    const actionRow = row(/pingAction/);
    expect(within(actionRow).getByText("Not called yet")).toBeInTheDocument();

    await user.click(within(actionRow).getByRole("button", { name: "Call the Server Action" }));
    expect(await within(actionRow).findByText("Running on the server…")).toBeInTheDocument();
    expect(pingAction).toHaveBeenCalledTimes(1);
    const [previous, formData] = pingAction.mock.calls[0];
    expect(previous).toBeNull();
    expect(formData).toBeInstanceOf(FormData);

    await act(async () => result.resolve(PING));
    expect(await within(actionRow).findByText("Ran in Node.js v24.0.0 at 12:00:02.500 UTC")).toBeInTheDocument();
  });
});
