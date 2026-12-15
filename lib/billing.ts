import { z } from "zod";

const field = (max: number) => z.string().trim().max(max);
export const billingKind = z.enum(["QUOTE", "INVOICE"]);
export type BillingKind = z.infer<typeof billingKind>;

export const paymentSettingsSchema = z.object({
  holder: field(120),
  bank: field(120),
  account: field(40),
  branch: field(40),
  accountType: field(80),
}).refine(({ holder, bank, account, branch, accountType }) =>
  !(holder || bank || account || branch || accountType) || Boolean(holder && bank && account),
  "Enter an account holder, bank and account number, or leave all banking fields blank."
);

export const emptyPaymentSettings = { holder: "", bank: "", account: "", branch: "", accountType: "" };
export type PaymentSettings = z.infer<typeof paymentSettingsSchema>;

const itemSchema = z.object({
  description: field(350).min(1, "Enter a description for each item.").transform((value) => value.replace(/\s+/g, " ")),
  quantity: z.number().int().min(1).max(999),
  unitCents: z.number().int().min(0).max(10_000_000),
  photo: z.string().max(600).refine((value) => !value || isBillingPhoto(value)).default(""),
});

export const billingDraftSchema = z.object({
  customer: field(160).min(1, "Enter the customer's name.").transform((value) => value.replace(/\s+/g, " ")),
  contact: field(300).transform((value) => value.replace(/\s*\n\s*/g, ", ")),
  subject: field(180).min(1, "Enter a title for the order.").transform((value) => value.replace(/\s+/g, " ")),
  items: z.array(itemSchema).min(1).max(30),
  notes: field(3500),
  terms: field(2000),
  deadline: z.union([z.literal(""), z.iso.date()]),
  depositRate: z.number().int().min(0).max(100),
}).refine(({ items }) => totalCents(items) <= 100_000_000, "The total must be R1,000,000 or less.")
  .refine(({ items }) => new Set(items.map((item) => item.photo).filter(Boolean)).size <= 6, "Choose up to six different item photos.");

export function isBillingPhoto(value: string) {
  try {
    const url = new URL(value);
    return url.origin === "https://res.cloudinary.com" && !url.username && !url.password &&
      /^\/[\w-]+\/image\/upload\/v\d+\/[\w/-]+\.(jpg|jpeg|png|webp|avif)$/i.test(url.pathname) &&
      !url.search && !url.hash;
  } catch {
    return false;
  }
}

export type BillingDraft = z.infer<typeof billingDraftSchema>;
export type BillingItem = BillingDraft["items"][number];
export const billingItemsSchema = z.array(itemSchema);
export const billingSnapshotsSchema = z.object({
  bank: paymentSettingsSchema,
  photos: z.record(z.string(), z.string()),
  source: z.string().optional(),
});
export type BillingSnapshot = z.infer<typeof billingSnapshotsSchema>;

export type BillingListItem = {
  id: string;
  kind: BillingKind;
  status: "DRAFT" | "ISSUED" | "ACCEPTED";
  reference: string | null;
  customer: string;
  subject: string;
  totalCents: number;
  paidCents: number;
  updatedAt: string;
};

export type BillingDetail = BillingListItem & BillingDraft & {
  revision: number;
  issuedAt: string | null;
  invoice: { id: string; reference: string | null } | null;
  quote: { id: string; reference: string | null } | null;
  payments: { id: string; amountCents: number; note: string; createdAt: string }[];
};

export function totalCents(items: { quantity: number; unitCents: number }[]) {
  return items.reduce((total, item) => total + item.quantity * item.unitCents, 0);
}

export function depositCents(total: number, percent: number) {
  return Math.round(total * percent / 100);
}

export function rand(cents: number) {
  return `R${(cents / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function parseCents(value: string) {
  const clean = value.trim().replace(",", ".");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(clean)) return null;
  const [whole, fraction = ""] = clean.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
