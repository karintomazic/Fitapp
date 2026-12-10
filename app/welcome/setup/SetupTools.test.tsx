import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SyncKeyGenerator } from "./SetupTools";

describe("SyncKeyGenerator", () => {
  it("makes a 64 character key", async () => {
    const user = userEvent.setup();
    render(<SyncKeyGenerator />);

    await user.click(screen.getByRole("button", { name: "Make my sync key" }));

    expect(screen.getByText(/^[0-9a-f]{64}$/)).toBeInTheDocument();
  });

  it("makes a different key each time", async () => {
    const user = userEvent.setup();
    render(<SyncKeyGenerator />);

    await user.click(screen.getByRole("button", { name: "Make my sync key" }));
    const firstKey = screen.getByText(/^[0-9a-f]{64}$/).textContent;
    await user.click(screen.getByRole("button", { name: "Make a new one" }));

    expect(screen.getByText(/^[0-9a-f]{64}$/).textContent).not.toBe(firstKey);
  });

  it("copies the key and tells screen readers it worked", async () => {
    // userEvent.setup() gives the test a fake clipboard we can read back
    const user = userEvent.setup();
    render(<SyncKeyGenerator />);

    await user.click(screen.getByRole("button", { name: "Make my sync key" }));
    const key = screen.getByText(/^[0-9a-f]{64}$/).textContent;
    await user.click(screen.getByRole("button", { name: "Copy" }));

    expect(await navigator.clipboard.readText()).toBe(key);
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Sync key copied");
  });

  it("says so when the browser blocks the clipboard", async () => {
    const user = userEvent.setup();
    render(<SyncKeyGenerator />);
    await user.click(screen.getByRole("button", { name: "Make my sync key" }));
    // userEvent.setup() put a fake clipboard in place; make it refuse
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("blocked"));

    await user.click(screen.getByRole("button", { name: "Copy" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't copy the key");
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });
});
