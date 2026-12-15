import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/auth";
import { jsonError } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import { billingItemsSchema } from "@/lib/billing";
import { BillingPhotoError, billingSnapshot, readBillingSnapshot } from "@/lib/billing-server";
import { buildBillingPdf } from "@/lib/billing-pdf";

export const runtime = "nodejs";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = await requireAuth(request);
  if (unauthorized) return unauthorized;
  const { id } = await params;
  const document = await prisma.billingDocument.findUnique({ where: { id } });
  if (!document) return jsonError("Document not found.", 404);
  try {
    const snapshot = document.status === "DRAFT"
      ? await billingSnapshot(billingItemsSchema.parse(document.items))
      : readBillingSnapshot(document.paymentInfo);
    const pdf = await buildBillingPdf(document, snapshot);
    const disposition = request.nextUrl.searchParams.has("preview") ? "inline" : "attachment";
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${document.reference ?? "MelCrochet-Draft"}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof BillingPhotoError) return jsonError(error.message, 422);
    throw error;
  }
}
