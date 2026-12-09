import { describe, expect, it } from "vitest";
import { describePath, getMessage, isTabId, messageHref, tabHref } from "./playground";

describe("playground routes", () => {
  it("builds the tab and message URLs under the playground", () => {
    expect(tabHref("drafts")).toBe("/architecture/navigation/playground/drafts");
    expect(messageHref("2")).toBe("/architecture/navigation/playground/messages/2");
    expect(isTabId("inbox")).toBe(true);
    expect(isTabId("messages")).toBe(false);
    expect(getMessage("9")).toBeUndefined();
  });

  it("describes every path the module renders, and leaves others alone", () => {
    expect(describePath("/architecture/navigation")).toBe("Navigation lessons");
    expect(describePath("/architecture/navigation/playground")).toBe("Playground overview");
    expect(describePath("/architecture/navigation/playground/archive")).toBe("Archive tab");
    expect(describePath("/architecture/navigation/playground/messages/3")).toBe("Message 3");
    expect(describePath("/hooks")).toBe("/hooks");
  });
});
