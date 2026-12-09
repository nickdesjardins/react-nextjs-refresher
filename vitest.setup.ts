/**
 * Runs before every test file.
 * - Adds DOM matchers such as toBeInTheDocument() / toHaveTextContent().
 * - Unmounts rendered trees after each test (needed because Vitest globals
 *   are off, so Testing Library cannot register its own afterEach hook).
 */
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
});
