import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PhotoModal } from "./photo-modal";

const { back } = vi.hoisted(() => ({ back: vi.fn<() => void>() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back,
    forward: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

// jsdom has no showModal() or close(). These stand-ins toggle the open
// attribute, which is the part of the dialog API the component relies on.
const nativeDialog = {
  showModal: HTMLDialogElement.prototype.showModal,
  close: HTMLDialogElement.prototype.close,
};
const showModal = vi.fn(function (this: HTMLDialogElement) {
  this.setAttribute("open", "");
});
const close = vi.fn(function (this: HTMLDialogElement) {
  this.removeAttribute("open");
});

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = showModal;
  HTMLDialogElement.prototype.close = close;
});

afterAll(() => {
  HTMLDialogElement.prototype.showModal = nativeDialog.showModal;
  HTMLDialogElement.prototype.close = nativeDialog.close;
});

beforeEach(() => {
  back.mockReset();
  showModal.mockClear();
  close.mockClear();
});

function Modal() {
  return (
    <PhotoModal title="Orbit" fullPageHref="/architecture/routing/gallery/photo/3">
      <p>A dark disc inside a thin ring.</p>
    </PhotoModal>
  );
}

describe("PhotoModal", () => {
  it("opens as a modal dialog named by its title, with the photo inside", () => {
    render(<Modal />);
    const dialog = screen.getByRole("dialog", { name: "Orbit" });
    expect(showModal).toHaveBeenCalledTimes(1);
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toContainElement(screen.getByText("A dark disc inside a thin ring."));
    expect(screen.getByRole("link", { name: "open it with a full page load" })).toHaveAttribute(
      "href",
      "/architecture/routing/gallery/photo/3",
    );
  });

  it("goes back in history when Close is pressed", async () => {
    const user = userEvent.setup();
    render(<Modal />);
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(back).toHaveBeenCalledTimes(1);
  });

  it("turns Escape into a Back navigation instead of closing the dialog itself", () => {
    render(<Modal />);
    const dialog = screen.getByRole("dialog", { name: "Orbit" });
    // Escape fires a cancelable "cancel" event on the dialog.
    const notCanceled = fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(notCanceled).toBe(false);
    expect(back).toHaveBeenCalledTimes(1);
    expect(close).not.toHaveBeenCalled();
  });

  it("goes back on a click outside the content, but not on a click inside it", async () => {
    const user = userEvent.setup();
    render(<Modal />);
    await user.click(screen.getByText("A dark disc inside a thin ring."));
    expect(back).not.toHaveBeenCalled();

    // A click on the backdrop targets the <dialog> element itself.
    await user.click(screen.getByRole("dialog", { name: "Orbit" }));
    expect(back).toHaveBeenCalledTimes(1);
  });

  it("closes when <Activity> hides it and opens again when it is shown", () => {
    const { rerender, container } = render(
      <Activity mode="visible">
        <Modal />
      </Activity>,
    );
    const dialog = container.querySelector("dialog");
    expect(dialog).toHaveAttribute("open");

    rerender(
      <Activity mode="hidden">
        <Modal />
      </Activity>,
    );
    // Hidden, not unmounted: the same element is still in the document, closed.
    expect(close).toHaveBeenCalledTimes(1);
    expect(container.querySelector("dialog")).toBe(dialog);
    expect(dialog).not.toHaveAttribute("open");

    rerender(
      <Activity mode="visible">
        <Modal />
      </Activity>,
    );
    expect(showModal).toHaveBeenCalledTimes(2);
    expect(dialog).toHaveAttribute("open");
  });
});
