"use client";
import { QRCodeSVG } from "qrcode.react";
import { buildWhatsAppLink } from "@/lib/whatsapp";
export default function ContactQR() {
  return (
    <figure className="mt-8 hidden items-center gap-5 lg:flex">
      <QRCodeSVG value={buildWhatsAppLink()} title="MelCrochet WhatsApp QR code" size={144} marginSize={4} />
      <figcaption>Scan to open WhatsApp on your phone.</figcaption>
    </figure>
  );
}
