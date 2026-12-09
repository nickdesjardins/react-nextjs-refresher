import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RouterLab } from "./router-lab";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams("q=link&step=1"),
}));

function renderLab() {
  return render(<RouterLab serverTime={<p>Server time placeholder</p>} />);
}

describe("RouterLab", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/architecture/navigation?q=link&step=1");
  });

  afterEach(() => {
    Object.values(router).forEach((fn) => fn.mockClear());
    window.history.replaceState(null, "", "/");
  });

  it("pushes or replaces the next step, keeping the other search params", async () => {
    const user = userEvent.setup();
    renderLab();

    await user.click(screen.getByRole("button", { name: 'router.push("?step=2")' }));
    expect(router.push).toHaveBeenCalledWith("/architecture/navigation?q=link&step=2", { scroll: false });

    await user.click(screen.getByRole("button", { name: 'router.replace("?step=2")' }));
    expect(router.replace).toHaveBeenCalledWith("/architecture/navigation?q=link&step=2", { scroll: false });
  });

  it("calls back, forward, refresh and prefetch, and logs each call", async () => {
    const user = userEvent.setup();
    renderLab();

    await user.click(screen.getByRole("button", { name: "router.back()" }));
    await user.click(screen.getByRole("button", { name: "router.forward()" }));
    await user.click(screen.getByRole("button", { name: "router.refresh()" }));
    await user.click(screen.getByRole("button", { name: 'router.prefetch("…/archive")' }));

    expect(router.back).toHaveBeenCalledTimes(1);
    expect(router.forward).toHaveBeenCalledTimes(1);
    expect(router.refresh).toHaveBeenCalledTimes(1);
    expect(router.prefetch).toHaveBeenCalledWith("/architecture/navigation/playground/archive");
    const log = screen.getByRole("log", { name: "What the router did" });
    expect(log).toHaveTextContent("The URL has step 1.");
    expect(log).toHaveTextContent("next dev requests nothing");
  });

  it("reads the step from the URL and renders the server slot next to its own counter", async () => {
    const user = userEvent.setup();
    renderLab();

    expect(screen.getByRole("status", { name: "Step from the URL" })).toHaveTextContent("1");
    expect(screen.getByText("Server time placeholder")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add one" }));
    expect(screen.getByRole("status", { name: "Client counter" })).toHaveTextContent("1");
  });
});
