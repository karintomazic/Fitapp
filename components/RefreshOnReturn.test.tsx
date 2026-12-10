import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RefreshOnReturn } from "./RefreshOnReturn";

// a fake router, so we can check router.refresh() was called
const refresh = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
}));

const reload = vi.fn();

// pretend the home screen app was closed and opened again
function reopenApp() {
  Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
  document.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => {
  vi.stubGlobal("location", { ...window.location, reload });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("RefreshOnReturn", () => {
  it("refreshes the data when the same version is still live", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ version: "abc123" })),
    );
    render(<RefreshOnReturn version="abc123" />);

    reopenApp();

    await vi.waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(reload).not.toHaveBeenCalled();
  });

  it("reloads the page when a new version was deployed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ version: "new456" })),
    );
    render(<RefreshOnReturn version="abc123" />);

    reopenApp();

    await vi.waitFor(() => expect(reload).toHaveBeenCalled());
    expect(refresh).not.toHaveBeenCalled();
  });

  it("still refreshes the data when the version check fails (offline)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new Error("offline"))),
    );
    render(<RefreshOnReturn version="abc123" />);

    reopenApp();

    await vi.waitFor(() => expect(refresh).toHaveBeenCalled());
  });
});
