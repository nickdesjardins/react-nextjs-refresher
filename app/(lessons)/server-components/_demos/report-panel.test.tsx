import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { failNextReportLoad } from "../_lib/actions";
import { ReportStats } from "./report-card";
import { ReportPanel } from "./report-panel";

// "use server" modules are mocked in component tests.
vi.mock("../_lib/actions", () => ({ failNextReportLoad: vi.fn(async () => {}) }));

const REPORT = { week: "Week 49, 2026", downloads: 48210, issuesClosed: 17, pullRequestsMerged: 9 };

describe("ReportPanel", () => {
  it("renders the server's children inside the boundary while nothing fails", () => {
    render(
      <ReportPanel>
        <ReportStats report={REPORT} />
      </ReportPanel>,
    );

    expect(screen.getByRole("region", { name: "Weekly report" })).toHaveTextContent("48,210");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("calls the Server Action and logs it when you arm the failure", async () => {
    const user = userEvent.setup();
    render(
      <ReportPanel>
        <ReportStats report={REPORT} />
      </ReportPanel>,
    );

    await user.click(screen.getByRole("button", { name: "Make the next load fail" }));

    await waitFor(() => expect(failNextReportLoad).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("log", { name: "Error boundary events" })).toHaveTextContent(
      "Armed: the next server render rejects the report promise",
    );
  });
});
