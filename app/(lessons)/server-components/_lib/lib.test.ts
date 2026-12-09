import { describe, expect, it } from "vitest";
import { formatCount, formatDay, formatUtcTime } from "./format";
import { armReportFailure, takeReportFailure } from "./report-store";

describe("format helpers", () => {
  it("formats days, counts and UTC times the same way on every machine", () => {
    expect(formatDay("2026-11-18", "short")).toBe("11/18/26");
    expect(formatDay("2026-11-18")).toBe("Nov 18, 2026");
    expect(formatDay("2026-11-18", "long")).toBe("November 18, 2026");
    expect(formatCount(48_210)).toBe("48,210");
    expect(formatCount(1_234_567)).toBe("1,234,567");
    expect(formatUtcTime(Date.UTC(2026, 11, 9, 14, 3, 7))).toBe("14:03:07 UTC");
  });
});

describe("report failure switch", () => {
  it("fails exactly one load after it is armed", () => {
    expect(takeReportFailure()).toBe(false);

    armReportFailure();

    expect(takeReportFailure()).toBe(true);
    expect(takeReportFailure()).toBe(false);
  });
});
