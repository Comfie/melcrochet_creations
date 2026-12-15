-- CreateEnum
CREATE TYPE "BillingKind" AS ENUM ('QUOTE', 'INVOICE');

-- CreateEnum
CREATE TYPE "BillingStatus" AS ENUM ('DRAFT', 'ISSUED', 'ACCEPTED');

-- CreateTable
CREATE TABLE "BillingDocument" (
    "id" TEXT NOT NULL,
    "kind" "BillingKind" NOT NULL,
    "status" "BillingStatus" NOT NULL DEFAULT 'DRAFT',
    "reference" TEXT,
    "revision" INTEGER NOT NULL DEFAULT 0,
    "customer" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "items" JSONB NOT NULL,
    "notes" TEXT NOT NULL,
    "terms" TEXT NOT NULL,
    "deadline" TEXT NOT NULL,
    "depositRate" INTEGER NOT NULL DEFAULT 0,
    "totalCents" INTEGER NOT NULL,
    "paidCents" INTEGER NOT NULL DEFAULT 0,
    "paymentInfo" JSONB,
    "issuedAt" TIMESTAMP(3),
    "acceptedAt" TIMESTAMP(3),
    "quoteId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BillingDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BillingPayment" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "note" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BillingPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BillingSettings" (
    "id" TEXT NOT NULL,
    "paymentInfo" JSONB NOT NULL,

    CONSTRAINT "BillingSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BillingDocument_reference_key" ON "BillingDocument"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "BillingDocument_quoteId_key" ON "BillingDocument"("quoteId");

-- CreateIndex
CREATE INDEX "BillingPayment_documentId_idx" ON "BillingPayment"("documentId");

-- AddForeignKey
ALTER TABLE "BillingDocument" ADD CONSTRAINT "BillingDocument_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "BillingDocument"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingPayment" ADD CONSTRAINT "BillingPayment_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "BillingDocument"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Existing paper quotations use MGH-001 through MGH-003.
CREATE SEQUENCE "BillingQuoteNumber" START WITH 4;
CREATE SEQUENCE "BillingInvoiceNumber" START WITH 1;
