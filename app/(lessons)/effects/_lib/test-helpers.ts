/**
 * Test-only helper shared by the demo tests in this folder (never imported
 * by app code). Reads the messages of an <EventLog>, without timestamps.
 */
import { screen, within } from "@testing-library/react";

/**
 * @param hidden Pass true when the log sits inside a hidden <Activity>:
 *   role queries skip hidden elements by default.
 */
export function logLines(name: string, hidden = false): string[] {
  const log = screen.getByRole("log", { name, hidden });
  return within(log)
    .getAllByRole("listitem", { hidden })
    .map((item) => (item.textContent ?? "").replace(/^\+\d+ms/, ""));
}

/** How many log lines contain `text`. */
export function countLines(name: string, text: string, hidden = false): number {
  return logLines(name, hidden).filter((line) => line.includes(text)).length;
}
