import { describe, expect, it } from "vitest";
import { MESSAGE_ID_HINT, parseMessageId } from "./open-message-types";

describe("parseMessageId", () => {
  it("accepts a known id, ignoring surrounding spaces", () => {
    expect(parseMessageId(" 2 ")).toEqual({ ok: true, id: "2" });
  });

  it("rejects a missing, empty or unknown id and echoes what was typed", () => {
    expect(parseMessageId(null)).toMatchObject({ ok: false, value: "" });
    expect(parseMessageId("   ")).toMatchObject({ ok: false, value: "" });
    expect(parseMessageId("7")).toEqual({
      ok: false,
      value: "7",
      error: `There’s no message “7”. ${MESSAGE_ID_HINT}`,
    });
  });

  it("rejects a file upload, which a hand-made request could send", () => {
    const file = new File(["2"], "id.txt");
    expect(parseMessageId(file)).toMatchObject({ ok: false });
  });

  it("lists the valid ids in its hint", () => {
    expect(MESSAGE_ID_HINT).toBe("Type 1, 2 or 3.");
  });
});
