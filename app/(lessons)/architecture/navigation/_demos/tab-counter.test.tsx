import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { describe, expect, it } from "vitest";
import { PlaygroundEventLog, PlaygroundLogProvider } from "./playground-log";
import { TabCounter } from "./tab-counter";

/** What Next does with a page you leave: <Activity mode="hidden"> instead of unmounting. */
function Playground({ inboxVisible }: { inboxVisible: boolean }) {
  return (
    <PlaygroundLogProvider>
      <Activity mode={inboxVisible ? "visible" : "hidden"}>
        <TabCounter page="Inbox" />
      </Activity>
      <PlaygroundEventLog />
    </PlaygroundLogProvider>
  );
}

describe("TabCounter", () => {
  it("keeps its count while hidden, and logs the effect's cleanup and setup", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Playground inboxVisible />);
    await user.click(screen.getByRole("button", { name: "Add one to this page’s counter" }));

    rerender(<Playground inboxVisible={false} />);
    // Hidden content stays in the DOM with display: none, out of the accessibility tree.
    expect(screen.queryByRole("status", { name: "Inbox counter" })).not.toBeInTheDocument();

    rerender(<Playground inboxVisible />);
    expect(screen.getByRole("status", { name: "Inbox counter" })).toHaveTextContent("1");

    const lines = screen.getByRole("log", { name: "Playground event log" }).textContent ?? "";
    expect(lines).toContain("Inbox: effect cleaned up (page hidden or removed)");
    expect(lines.lastIndexOf("Inbox: effect set up (page shown)")).toBeGreaterThan(
      lines.indexOf("Inbox: effect cleaned up"),
    );
  });
});
