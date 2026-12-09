import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import Modal from "../../src/components/Overlay/Modal/Modal";

function ModalHarness() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open dialog
      </button>
      <Modal title="Confirm change" description="This change is permanent." isOpen={isOpen} onToggle={() => setIsOpen(false)} type="danger" />
    </>
  );
}

describe("Modal accessibility", () => {
  it("has an accessible name and restores focus after Escape", async () => {
    render(<ModalHarness />);
    const trigger = screen.getByRole("button", { name: "Open dialog" });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Confirm change" });
    expect(dialog).toHaveAttribute("aria-describedby");
    expect(document.activeElement).toHaveAccessibleName("Close");

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });
});
