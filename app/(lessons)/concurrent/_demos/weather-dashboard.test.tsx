import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ServerSidebar } from "../_components/weather-panel";
import { WeatherDashboard } from "./weather-dashboard";

/** The render count of the named box itself (its first counter; nested boxes come later). */
function ownRenders(name: string) {
  const box = screen.getByRole("group", { name: `<${name}>` });
  return within(box).getAllByTestId("commit-count")[0].textContent;
}

function renderDemo() {
  // In the app, <ServerSidebar /> renders on the server. Here it is an element
  // created once, which is all the demo relies on: the same element on every render.
  return render(<WeatherDashboard contextTree={<ServerSidebar />} />);
}

describe("WeatherDashboard", () => {
  it("with prop drilling, re-renders every level when the units change", async () => {
    const user = userEvent.setup();
    renderDemo();
    const reading = screen.getByRole("status", { name: "Temperature in Lisbon" });
    expect(reading).toHaveTextContent("21 °C");
    expect(within(screen.getByRole("group", { name: "<Sidebar>" })).getAllByText("(only passed on)")).toHaveLength(2);

    await user.click(screen.getByRole("switch", { name: "Show Fahrenheit" }));

    expect(reading).toHaveTextContent("70 °F");
    for (const name of ["WeatherDashboard", "Sidebar", "WeatherCard", "Temperature"]) {
      expect(ownRenders(name)).toBe("2");
    }
  });

  it("with context, re-renders only the provider's owner and the reader", async () => {
    const user = userEvent.setup();
    renderDemo();

    await user.click(screen.getByRole("button", { name: "Context" }));
    const sidebar = screen.getByRole("group", { name: "<Sidebar>" });
    // Sidebar and WeatherCard: Server Components without a units prop.
    expect(within(sidebar).getAllByText("Server Component")).toHaveLength(2);
    expect(within(sidebar).getAllByText("No props")).toHaveLength(2);

    await user.click(screen.getByRole("switch", { name: "Show Fahrenheit" }));

    expect(screen.getByRole("status", { name: "Temperature in Lisbon" })).toHaveTextContent("70 °F");
    expect(ownRenders("Temperature")).toBe("2"); // mount + the units change
    expect(ownRenders("WeatherDashboard")).toBe("3"); // mount + approach + units
  });
});
