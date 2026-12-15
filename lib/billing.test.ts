import { describe, expect, it } from "vitest";
import { billingDraftSchema, depositCents, parseCents, totalCents } from "./billing";

const draft = {
  customer: "Sample client", contact: "", subject: "Custom crochet",
  items: [{ description: "Babywear set", quantity: 2, unitCents: 30000 }],
  notes: "", terms: "", deadline: "2026-12-31", depositRate: 50,
};

describe("billing totals and document inputs", () => {
  it("keeps rand amounts in exact cents and rounds a half-cent deposit up", () => {
    expect(parseCents("300,01")).toBe(30001);
    expect(parseCents("4.123")).toBeNull();
    expect(totalCents([{ quantity: 3, unitCents: 1999 }])).toBe(5997);
    expect(depositCents(5997, 50)).toBe(2999);
  });

  it("rejects invalid quantities, dates, rates and totals even when submitted directly", () => {
    expect(billingDraftSchema.safeParse(draft).success).toBe(true);
    expect(billingDraftSchema.safeParse({ ...draft, depositRate: 101 }).success).toBe(false);
    expect(billingDraftSchema.safeParse({ ...draft, deadline: "2026-02-30" }).success).toBe(false);
    expect(billingDraftSchema.safeParse({ ...draft, items: [{ ...draft.items[0], quantity: 1.5 }] }).success).toBe(false);
    expect(billingDraftSchema.safeParse({ ...draft, items: [{ ...draft.items[0], quantity: 999, unitCents: 10_000_000 }] }).success).toBe(false);
  });

  it("accepts only direct Cloudinary originals for document photos", () => {
    const withPhoto = (photo: string) => ({ ...draft, items: [{ ...draft.items[0], photo }] });
    expect(billingDraftSchema.safeParse(withPhoto("https://res.cloudinary.com/brand/image/upload/v123/folder/piece.jpg")).success).toBe(true);
    expect(billingDraftSchema.safeParse(withPhoto("http://127.0.0.1/piece.jpg")).success).toBe(false);
    expect(billingDraftSchema.safeParse(withPhoto("https://res.cloudinary.com.example.org/brand/image/upload/v123/piece.jpg")).success).toBe(false);
  });
});
