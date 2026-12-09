import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Dropdown from "../../src/components/Input/Dropdown/Dropdown";

const values = [
  { name: "Alpha", value: "alpha" },
  { name: "Beta", value: "beta" },
  { name: "Gamma", value: "gamma" },
];

describe("Dropdown keyboard behavior", () => {
  it("moves through options with arrow keys and selects with Enter", async () => {
    const onChange = vi.fn();
    render(<Dropdown values={values} selectedValue="alpha" onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Select a value" }));

    const alpha = screen.getByRole("option", { name: "Alpha" });
    const beta = screen.getByRole("option", { name: "Beta" });
    expect(document.activeElement).toBe(alpha);

    fireEvent.keyDown(alpha, { key: "ArrowDown" });
    expect(document.activeElement).toBe(beta);

    fireEvent.keyDown(beta, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("beta");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Select a value" }));
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<Dropdown values={values} selectedValue="alpha" onChange={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: "Select a value" });

    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole("option", { name: "Alpha" }), { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    expect(document.activeElement).toBe(trigger);
  });
});
