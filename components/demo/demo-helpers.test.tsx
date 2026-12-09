import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { CommitCounter } from "./commit-counter";
import { createEventLogStore, EventLog } from "./event-log";

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <button onClick={() => setCount((c) => c + 1)}>Increment {count}</button>
      <CommitCounter />
    </div>
  );
}

describe("CommitCounter", () => {
  it("counts one commit per parent render", async () => {
    const user = userEvent.setup();
    render(<Counter />);
    expect(screen.getByTestId("commit-count")).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: /increment/i }));
    await user.click(screen.getByRole("button", { name: /increment/i }));
    expect(screen.getByTestId("commit-count")).toHaveTextContent("3");
  });
});

describe("event log store", () => {
  it("records entries, notifies subscribers and clears", () => {
    const store = createEventLogStore(2);
    let notifications = 0;
    const unsubscribe = store.subscribe(() => notifications++);

    store.log("one");
    store.log("two", "mount");
    store.log("three", "cleanup"); // limit is 2: "one" is dropped

    expect(store.getSnapshot().map((entry) => entry.message)).toEqual(["two", "three"]);
    expect(notifications).toBe(3);

    store.clear();
    expect(store.getSnapshot()).toEqual([]);
    unsubscribe();
  });

  it("renders entries as they are logged", () => {
    const store = createEventLogStore();
    render(<EventLog store={store} title="Connection log" />);
    expect(screen.getByText("Nothing logged yet.")).toBeInTheDocument();

    act(() => store.log("connected", "mount"));
    expect(screen.getByRole("log", { name: "Connection log" })).toHaveTextContent("connected");
  });
});
