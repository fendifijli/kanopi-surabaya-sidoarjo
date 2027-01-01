import { describe, expect, it } from "vitest";

import { inquirySchema, type Inquiry } from "@/lib/inquiry-schema";
import { whatsappLink, inquiryMessage } from "@/lib/whatsapp";

const inquiry: Inquiry = {
  name: "Budi",
  whatsapp: "0812-3456-7890",
  location: "Waru, Sidoarjo",
  canopy_type: "Kanopi Kaca",
  dimensions: "4 x 6 m",
  message: "Warna hitam & putih",
};

describe("permintaan konsultasi", () => {
  it("menulis isi formulir ke pesan untuk nomor admin", () => {
    const url = new URL(whatsappLink("0813 3051 9051", inquiryMessage(inquiry)));
    expect(url.pathname).toBe("/6281330519051");
    const text = url.searchParams.get("text");
    for (const value of Object.values(inquiry)) expect(text).toContain(value);
  });

  it("menolak nomor WhatsApp yang tidak berisi angka lengkap", () => {
    expect(inquirySchema.safeParse(inquiry).success).toBe(true);
    expect(inquirySchema.safeParse({ ...inquiry, whatsapp: "12345" }).success).toBe(false);
  });
});
