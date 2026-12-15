import { NextRequest, NextResponse } from "next/server";
import { requireAuth, requireOwner } from "@/lib/auth";
import { paymentSettingsSchema } from "@/lib/billing";
import { paymentSettings } from "@/lib/billing-server";
import { jsonValidationError } from "@/lib/api-response";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const unauthorized = await requireAuth(request);
  if (unauthorized) return unauthorized;
  return NextResponse.json(await paymentSettings(), { headers: { "Cache-Control": "private, no-store" } });
}

export async function PUT(request: NextRequest) {
  const { response } = await requireOwner(request);
  if (response) return response;
  const parsed = paymentSettingsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonValidationError(parsed.error.issues);
  await prisma.billingSettings.upsert({
    where: { id: "default" },
    create: { id: "default", paymentInfo: parsed.data },
    update: { paymentInfo: parsed.data },
  });
  return NextResponse.json(parsed.data);
}
