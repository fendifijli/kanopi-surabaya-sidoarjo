import type { Inquiry } from "./inquiry-schema";

/** 0813…, +62 813… and 62813… all become 62813…, the form wa.me expects. */
export function normalizeWhatsapp(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function whatsappLink(
  number: string,
  text = "Halo KANOPI STUDIO, saya ingin konsultasi kanopi.",
) {
  return `https://wa.me/${normalizeWhatsapp(number)}?text=${encodeURIComponent(text)}`;
}

export function inquiryMessage(inquiry: Inquiry): string {
  return [
    "Halo KANOPI STUDIO, saya ingin konsultasi kanopi.",
    "",
    `Nama: ${inquiry.name}`,
    `WhatsApp: ${inquiry.whatsapp}`,
    `Lokasi proyek: ${inquiry.location}`,
    `Jenis kanopi: ${inquiry.canopy_type}`,
    ...(inquiry.dimensions ? [`Perkiraan ukuran: ${inquiry.dimensions}`] : []),
    ...(inquiry.message ? [`Pesan: ${inquiry.message}`] : []),
  ].join("\n");
}
