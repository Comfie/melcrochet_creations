import type { BillingKind, Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { billingSnapshotsSchema, emptyPaymentSettings, isBillingPhoto, paymentSettingsSchema, type BillingItem, type BillingSnapshot } from "@/lib/billing";

export const billingListSelect = {
  id: true, kind: true, status: true, reference: true, customer: true,
  subject: true, totalCents: true, paidCents: true, updatedAt: true,
} satisfies Prisma.BillingDocumentSelect;

export const billingDetailSelect = {
  ...billingListSelect, revision: true, contact: true, items: true, notes: true,
  terms: true, deadline: true, depositRate: true, issuedAt: true,
  quote: { select: { id: true, reference: true } },
  invoice: { select: { id: true, reference: true } },
  payments: { orderBy: { createdAt: "asc" }, select: { id: true, amountCents: true, note: true, createdAt: true } },
} satisfies Prisma.BillingDocumentSelect;

export async function paymentSettings() {
  const record = await prisma.billingSettings.findUnique({ where: { id: "default" } });
  return record ? paymentSettingsSchema.parse(record.paymentInfo) : emptyPaymentSettings;
}

export async function nextBillingReference(tx: Prisma.TransactionClient, kind: BillingKind) {
  const [row] = kind === "QUOTE"
    ? await tx.$queryRaw<{ number: number }[]>`SELECT nextval('"BillingQuoteNumber"')::int AS number`
    : await tx.$queryRaw<{ number: number }[]>`SELECT nextval('"BillingInvoiceNumber"')::int AS number`;
  return `${kind === "QUOTE" ? "MGH" : "MGH-INV"}-${String(row.number).padStart(3, "0")}`;
}

export async function billingSnapshot(items: BillingItem[]): Promise<BillingSnapshot> {
  const urls = [...new Set(items.map((item) => item.photo).filter(Boolean))];
  const [bank, entries] = await Promise.all([
    paymentSettings(),
    Promise.all(urls.map(async (url) => [url, await fetchPhoto(url)] as const)),
  ]);
  return { bank, photos: Object.fromEntries(entries) };
}

export function readBillingSnapshot(value: Prisma.JsonValue | null) {
  return billingSnapshotsSchema.parse(value);
}

export class BillingPhotoError extends Error {}

async function fetchPhoto(url: string) {
  if (!isBillingPhoto(url)) throw new BillingPhotoError("Choose a photo from the catalogue.");
  try {
    // A bounded JPEG thumbnail keeps the archive and the downloaded document small.
    const thumbnail = url.replace("/upload/", "/upload/c_limit,w_280,h_280,f_jpg,q_80/");
    const response = await fetch(thumbnail, { redirect: "error", signal: AbortSignal.timeout(8000), cache: "no-store" });
    if (!response.ok || !response.body || !response.headers.get("content-type")?.startsWith("image/jpeg")) throw new Error();
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let bytes = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        bytes += value.length;
        if (bytes > 175_000) throw new Error();
        chunks.push(value);
      }
    } finally {
      await reader.cancel().catch(() => {});
    }
    const photo = Buffer.concat(chunks);
    if (photo[0] !== 255 || photo[1] !== 216) throw new Error();
    return photo.toString("base64");
  } catch {
    throw new BillingPhotoError("An item photo could not be loaded. Try again or remove it from the draft.");
  }
}
