import { describe, expect, it } from "vitest";
import { DECIMAL_PATTERN, parseDecimal } from "./parseDecimal";

describe("parseDecimal", () => {
  it("reads a dot or a comma as the decimal point", () => {
    expect(parseDecimal("59.8")).toBe(59.8);
    expect(parseDecimal("59,8")).toBe(59.8);
  });

  it("ignores spaces around the number", () => {
    expect(parseDecimal(" 72,4 ")).toBe(72.4);
  });

  it("returns NaN for text that isn't a number", () => {
    expect(parseDecimal("abc")).toBeNaN();
  });
});

describe("DECIMAL_PATTERN", () => {
  // the browser checks the whole value against the pattern
  const pattern = new RegExp(`^(?:${DECIMAL_PATTERN})$`);

  it("accepts whole numbers and numbers with a comma or dot", () => {
    expect(pattern.test("60")).toBe(true);
    expect(pattern.test("59.8")).toBe(true);
    expect(pattern.test("59,80")).toBe(true);
  });

  it("rejects letters, minus signs and a trailing comma", () => {
    expect(pattern.test("abc")).toBe(false);
    expect(pattern.test("-5")).toBe(false);
    expect(pattern.test("59,")).toBe(false);
  });
});
