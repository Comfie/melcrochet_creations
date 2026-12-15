import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { jsonError, jsonValidationError } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import { billingDraftSchema, billingItemsSchema, totalCents } from "@/lib/billing";
import { BillingPhotoError, billingDetailSelect, billingSnapshot, nextBillingReference, readBillingSnapshot } from "@/lib/billing-server";

type Context = { params: Promise<{ id: string }> };
const revision = z.number().int().nonnegative();
const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), revision, draft: billingDraftSchema }),
  z.object({ action: z.literal("issue"), revision }),
  z.object({ action: z.literal("accept"), revision }),
  z.object({ action: z.literal("convert"), revision, deadline: z.union([z.literal(""), z.iso.date()]) }),
  z.object({ action: z.literal("payment"), revision, amountCents: z.number().int().positive().max(100_000_000), note: z.string().trim().max(300) }),
]);

export async function GET(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth(request);
  if (unauthorized) return unauthorized;
  const { id } = await params;
  const document = await prisma.billingDocument.findUnique({ where: { id }, select: billingDetailSelect });
  if (!document) return jsonError("Document not found.", 404);
  return NextResponse.json(document, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const unauthorized = await requireAuth(request);
  if (unauthorized) return unauthorized;
  const { id } = await params;
  const input = actionSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonValidationError(input.error.issues);
  const action = input.data;
  const doc = await prisma.billingDocument.findUnique({ where: { id } });
  if (!doc) return jsonError("Document not found.", 404);

  if (action.action === "convert") {
    const invoice = await prisma.billingDocument.findUnique({ where: { quoteId: id }, select: billingDetailSelect });
    if (invoice) return NextResponse.json(invoice);
  }
  if (doc.revision !== action.revision) return conflict();

  const where = { id, revision: action.revision, status: doc.status };
  try {
    switch (action.action) {
      case "save":
        if (doc.status !== "DRAFT") return jsonError("Only drafts can be edited.", 409);
        return await update({ ...action.draft, totalCents: totalCents(action.draft.items) });

      case "issue": {
        if (doc.status !== "DRAFT") return jsonError("This document has already been issued.", 409);
        const snapshot = await billingSnapshot(billingItemsSchema.parse(doc.items));
        return await prisma.$transaction(async (tx) => {
          const reference = await nextBillingReference(tx, doc.kind);
          const result = await tx.billingDocument.updateMany({
            where, data: { reference, status: "ISSUED", issuedAt: new Date(), paymentInfo: snapshot, revision: { increment: 1 } },
          });
          if (!result.count) return conflict();
          return NextResponse.json(await tx.billingDocument.findUniqueOrThrow({ where: { id }, select: billingDetailSelect }));
        });
      }

      case "accept":
        if (doc.kind !== "QUOTE" || doc.status !== "ISSUED") return jsonError("Only issued quotes can be accepted.", 409);
        return await update({ status: "ACCEPTED", acceptedAt: new Date() });

      case "convert": {
        if (doc.kind !== "QUOTE" || doc.status !== "ACCEPTED") return jsonError("Mark the quote accepted before creating its invoice.", 409);
        const snapshot = readBillingSnapshot(doc.paymentInfo);
        const invoice = await prisma.$transaction(async (tx) => {
          const reference = await nextBillingReference(tx, "INVOICE");
          return tx.billingDocument.create({
            data: {
              kind: "INVOICE", status: "ISSUED", reference, quoteId: id, issuedAt: new Date(),
              customer: doc.customer, contact: doc.contact, subject: doc.subject,
              items: billingItemsSchema.parse(doc.items), notes: doc.notes, terms: doc.terms,
              deadline: action.deadline, depositRate: doc.depositRate, totalCents: doc.totalCents,
              paymentInfo: { ...snapshot, ...(doc.reference ? { source: doc.reference } : {}) },
            },
            select: billingDetailSelect,
          });
        });
        return NextResponse.json(invoice, { status: 201 });
      }

      case "payment": {
        if (doc.kind !== "INVOICE" || doc.status !== "ISSUED") return jsonError("Payments can only be recorded against an issued invoice.", 409);
        if (action.amountCents > doc.totalCents - doc.paidCents) return jsonError("Payment exceeds the outstanding balance.", 400);
        return await prisma.$transaction(async (tx) => {
          const result = await tx.billingDocument.updateMany({
            where, data: { paidCents: { increment: action.amountCents }, revision: { increment: 1 } },
          });
          if (!result.count) return conflict();
          await tx.billingPayment.create({ data: { documentId: id, amountCents: action.amountCents, note: action.note } });
          return NextResponse.json(await tx.billingDocument.findUniqueOrThrow({ where: { id }, select: billingDetailSelect }));
        });
      }
    }
  } catch (error) {
    if (error instanceof BillingPhotoError) return jsonError(error.message, 422);
    if (action.action === "convert" && error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const invoice = await prisma.billingDocument.findUnique({ where: { quoteId: id }, select: billingDetailSelect });
      if (invoice) return NextResponse.json(invoice);
    }
    throw error;
  }

  async function update(data: Prisma.BillingDocumentUpdateManyMutationInput) {
    return prisma.$transaction(async (tx) => {
      const result = await tx.billingDocument.updateMany({ where, data: { ...data, revision: { increment: 1 } } });
      if (!result.count) return conflict();
      return NextResponse.json(await tx.billingDocument.findUniqueOrThrow({ where: { id }, select: billingDetailSelect }));
    });
  }
}

function conflict() {
  return jsonError("This document changed in another session. Reopen it and try again.", 409);
}
