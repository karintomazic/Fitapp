// Adds matchers like toBeInTheDocument() and toHaveAttribute() to expect()
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// remove what the last test rendered, so tests don't see each other's HTML
afterEach(() => {
  cleanup();
});
