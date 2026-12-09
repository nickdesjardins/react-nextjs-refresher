import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { describe, expect, it } from "vitest";
import { logLines } from "../_lib/test-helpers";
import { ContactNotesDemo } from "./contact-notes";

const LOG = "What the effect version left behind";

function panel(name: string) {
  return within(screen.getByRole("region", { name }));
}

const PANELS = ["Reset by an effect", "Reset by a key"];

describe("ContactNotesDemo", () => {
  it("clears the draft both ways, but the effect version commits the old draft first", async () => {
    const user = userEvent.setup();
    render(<ContactNotesDemo />);
    for (const name of PANELS) {
      await user.type(panel(name).getByRole("textbox", { name: "Note to Ada" }), "Lunch on Friday?");
    }

    await user.click(screen.getByRole("button", { name: "Bao" }));

    for (const name of PANELS) {
      expect(panel(name).getByRole("textbox", { name: "Note to Bao" })).toHaveValue("");
    }
    expect(logLines(LOG)).toEqual(["Committed the note to Bao with the previous draft: “Lunch on Friday?”"]);
  });

  it("keeps a field the effect forgot to reset, while the key resets everything", async () => {
    const user = userEvent.setup();
    render(<ContactNotesDemo />);
    for (const name of PANELS) {
      await user.click(panel(name).getByRole("switch", { name: "Mark as urgent" }));
    }

    await user.click(screen.getByRole("button", { name: "Chidi" }));

    expect(panel("Reset by an effect").getByRole("switch", { name: "Mark as urgent" })).toBeChecked();
    expect(panel("Reset by a key").getByRole("switch", { name: "Mark as urgent" })).not.toBeChecked();
    expect(logLines(LOG)).toEqual(["The note to Chidi is still marked urgent: the effect forgot that field"]);
    // The keyed editor is a new instance: its render count starts over.
    expect(panel("Reset by a key").getByTestId("commit-count")).toHaveTextContent("1");
  });

  it("loses the effect version's draft when Activity shows the page again, and keeps the keyed one", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Activity mode="visible">
        <ContactNotesDemo />
      </Activity>,
    );
    for (const name of PANELS) {
      await user.type(panel(name).getByRole("textbox", { name: "Note to Ada" }), "Lunch on Friday?");
    }

    rerender(
      <Activity mode="hidden">
        <ContactNotesDemo />
      </Activity>,
    );
    rerender(
      <Activity mode="visible">
        <ContactNotesDemo />
      </Activity>,
    );

    // Same contact, but the reset effect ran again when the page was shown.
    expect(panel("Reset by an effect").getByRole("textbox", { name: "Note to Ada" })).toHaveValue("");
    expect(panel("Reset by a key").getByRole("textbox", { name: "Note to Ada" })).toHaveValue("Lunch on Friday?");
  });
});
