import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { billingDraftSchema, billingKind, totalCents } from "@/lib/billing";
import { billingDetailSelect, billingListSelect } from "@/lib/billing-server";
import { jsonValidationError } from "@/lib/api-response";

const createSchema = z.object({ kind: billingKind, draft: billingDraftSchema });

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth(request);
  if (unauthorized) return unauthorized;
  const documents = await prisma.billingDocument.findMany({ select: billingListSelect, orderBy: { updatedAt: "desc" } });
  return NextResponse.json(documents, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAuth(request);
  if (unauthorized) return unauthorized;
  const input = createSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonValidationError(input.error.issues);
  const { kind, draft } = input.data;
  const document = await prisma.billingDocument.create({
    data: { kind, ...draft, totalCents: totalCents(draft.items) },
    select: billingDetailSelect,
  });
  return NextResponse.json(document, { status: 201 });
}
