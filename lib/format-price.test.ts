import { describe, it, expect } from "vitest";
import { formatPrice } from "./format-price";

describe("formatPrice", () => {
  it("formats a FIXED price with the ZAR symbol and no decimals", () => {
    expect(formatPrice("FIXED", 550, "ZAR")).toBe("R550");
  });

  it("groups thousands with a non-breaking space", () => {
    expect(formatPrice("FIXED", 1600, "ZAR")).toBe("R1\u00a0600");
  });

  it("returns 'Price on request' for QUOTE price type without a starting price", () => {
    expect(formatPrice("QUOTE", null, "ZAR")).toBe("Price on request");
  });

  it("labels a verified variable minimum", () => {
    expect(formatPrice("QUOTE", 1200)).toBe("From R1\u00a0200");
  });

  it("uses the raw currency code as the symbol when currency is not ZAR", () => {
    expect(formatPrice("FIXED", 100, "USD")).toBe("USD100");
  });

  it("accepts a Prisma Decimal-like value (has toString/valueOf)", () => {
    const decimalLike = { valueOf: () => "1200", toString: () => "1200" };
    expect(formatPrice("FIXED", decimalLike, "ZAR")).toBe("R1\u00a0200");
  });
});
