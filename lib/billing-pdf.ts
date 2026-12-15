import PDFDocument from "pdfkit";
import { join } from "node:path";
import { billingItemsSchema, depositCents, rand, type BillingSnapshot } from "@/lib/billing";
import type { BillingDocument } from "@prisma/client";
import { SITE } from "@/lib/site";

const ink = "#151515";
const brown = "#3B2D26";
const gold = "#876420";
const cream = "#F7F0E3";

function displayDate(value: string) {
  return new Intl.DateTimeFormat("en-ZA", { dateStyle: "long", timeZone: "Africa/Johannesburg" }).format(new Date(value));
}

export async function buildBillingPdf(record: BillingDocument, snapshot: BillingSnapshot) {
  const doc = new PDFDocument({ size: "A4", margins: { top: 42, right: 42, bottom: 36, left: 42 }, bufferPages: true, info: { Title: record.reference ?? "MelCrochet draft", Author: SITE.name } });
  const chunks: Buffer[] = [];
  const result = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  const quote = record.kind === "QUOTE";
  const left = 42;
  const right = doc.page.width - left;
  const width = right - left;
  const bottom = doc.page.height - 66;
  const tableLabels = ["Description", "Qty", "Unit price", "Amount"];
  let y = 42;

  function header(first: boolean) {
    doc.image(join(process.cwd(), "public/brand/melcrochet-billing-logo.png"), left, 36, { width: first ? 200 : 122 });
    doc.font("Helvetica-Bold").fontSize(first ? 22 : 13).fillColor(ink)
      .text(quote ? "QUOTATION" : "INVOICE", left, 46, { width, align: "right", lineBreak: false });
    doc.font("Helvetica").fontSize(10).fillColor(gold)
      .text(record.reference ?? "DRAFT PREVIEW", left, first ? 74 : 66, { width, align: "right", lineBreak: false });
    y = first ? 109 : 93;
  }

  function space(height: number, table = false) {
    if (y + height <= bottom) return;
    doc.addPage();
    header(false);
    if (table) tableHeader();
  }

  function paragraph(text: string, size = 10, colour = brown) {
    doc.font("Helvetica").fontSize(size).fillColor(colour);
    doc.text(text, left, y, { width, lineGap: 3 });
    y = doc.y + 7;
  }

  function tableHeader() {
    doc.rect(left, y, width, 25).fill(ink);
    doc.font("Helvetica-Bold").fontSize(9).fillColor("#ffffff");
    doc.text(tableLabels[0], left + 10, y + 8, { lineBreak: false });
    for (const [index, offset, columnWidth] of [[1, 264, 31], [2, 304, 88], [3, 403, 99]]) {
      doc.text(tableLabels[index], left + offset, y + 8, { width: columnWidth, align: "right", lineBreak: false });
    }
    y += 25;
  }

  header(true);
  doc.moveTo(left, y).lineTo(right, y).lineWidth(1).strokeColor(gold).stroke();
  y += 16;
  paragraph(SITE.name + "  |  " + SITE.email + "  |  " + SITE.whatsappDisplay, 9);
  doc.font("Times-Bold").fontSize(22).fillColor(ink).text(record.subject, left, y + 5, { width });
  y = doc.y + 12;
  paragraph((quote ? "Prepared for  " : "Bill to  ") + record.customer, 11, ink);
  if (record.contact) paragraph(record.contact);
  if (record.issuedAt) paragraph("Issued  " + displayDate(record.issuedAt.toISOString()));
  if (record.deadline) paragraph((quote ? "Valid until  " : "Payment due  ") + displayDate(record.deadline));
  if (snapshot.source) paragraph("From quotation  " + snapshot.source);
  y += 8;
  tableHeader();

  const items = billingItemsSchema.parse(record.items);
  for (const [index, item] of items.entries()) {
    const photo = snapshot.photos[item.photo];
    const inset = photo ? 76 : 10;
    const textWidth = 255 - inset;
    doc.font("Helvetica").fontSize(10);
    const height = Math.max(photo ? 70 : 35, doc.heightOfString(item.description, { width: textWidth, lineGap: 2 }) + 22);
    space(height, true);
    doc.rect(left, y, width, height).fill(index % 2 ? "#ffffff" : cream);
    if (photo) doc.image(Buffer.from(photo, "base64"), left + 8, y + 7, { fit: [58, 56], align: "center", valign: "center" });
    doc.font("Helvetica").fontSize(10).fillColor(ink).text(item.description, left + inset, y + 10, { width: textWidth, lineGap: 2 });
    doc.text(String(item.quantity), left + 264, y + 10, { width: 31, align: "right", lineBreak: false });
    doc.text(rand(item.unitCents), left + 304, y + 10, { width: 88, align: "right", lineBreak: false });
    doc.text(rand(item.quantity * item.unitCents), left + 403, y + 10, { width: 99, align: "right", lineBreak: false });
    y += height;
  }

  const totals = [["Total", rand(record.totalCents)]];
  const deposit = depositCents(record.totalCents, record.depositRate);
  if (quote && deposit) totals.push([`Deposit required (${record.depositRate}%)`, rand(deposit)], ["Balance after deposit", rand(record.totalCents - deposit)]);
  if (!quote) totals.push(["Payments received", rand(record.paidCents)], ["Balance due", rand(record.totalCents - record.paidCents)]);
  space(18 + totals.length * 24);
  y += 12;
  for (const [label, amount] of totals) {
    const prominent = label === "Total" || label === "Balance due";
    doc.rect(left, y, width, 24).fill(prominent ? cream : "#ffffff");
    doc.font(prominent ? "Helvetica-Bold" : "Helvetica").fontSize(11).fillColor(ink)
      .text(label, left + 10, y + 6, { width: 325, lineBreak: false });
    doc.text(amount, left + 350, y + 6, { width: width - 360, align: "right", lineBreak: false });
    y += 24;
  }

  function section(title: string, text: string) {
    if (!text) return;
    doc.font("Helvetica").fontSize(10);
    const height = doc.heightOfString(text, { width, lineGap: 3 });
    space(39 + Math.min(height, 100));
    y += 13;
    doc.font("Helvetica-Bold").fontSize(10).fillColor(gold).text(title, left, y, { width, lineBreak: false });
    y += 16;
    doc.font("Helvetica").fontSize(10);
    for (const line of text.split("\n")) {
      if (!line.trim()) { y += 6; continue; }
      let chunk = "";
      for (const word of line.split(/\s+/)) {
        const next = chunk ? chunk + " " + word : word;
        if (doc.heightOfString(next, { width, lineGap: 3 }) > 90 && chunk) {
          space(doc.heightOfString(chunk, { width, lineGap: 3 }) + 7);
          paragraph(chunk);
          y -= 5;
          chunk = word;
        } else {
          chunk = next;
        }
      }
      if (chunk) {
        space(doc.heightOfString(chunk, { width, lineGap: 3 }) + 7);
        paragraph(chunk);
      }
    }
  }

  section("Scope and notes", record.notes);
  section("Payment terms", record.terms);
  const bank = snapshot.bank;
  if (bank.account) {
    section("EFT payment details", [
      bank.holder, bank.bank,
      "Account number  " + bank.account,
      bank.accountType && "Account type  " + bank.accountType,
      bank.branch && "Branch code  " + bank.branch,
      record.reference && "Payment reference  " + record.reference,
    ].filter(Boolean).join("\n"));
  }

  const pages = doc.bufferedPageRange();
  for (let index = 0; index < pages.count; index++) {
    doc.switchToPage(index + pages.start);
    doc.font("Helvetica").fontSize(8).fillColor(brown)
      .text(`${SITE.name}  |  ${record.reference ?? "Draft"}  |  Page ${index + 1} of ${pages.count}`, left, doc.page.height - 46,
        { width, align: "center", lineBreak: false });
  }
  doc.end();
  return result;
}
