import { z } from "zod";

import { CANOPY_TYPES } from "./canopy-types";

export const MAX_PHOTOS = 4;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const inquirySchema = z.object({
  name: z.string().trim().min(2, "Mohon isi nama Anda").max(100, "Nama terlalu panjang"),
  whatsapp: z
    .string()
    .trim()
    .max(25, "Nomor terlalu panjang")
    .refine(
      (v) => /^[+\d\s()-]+$/.test(v) && /^\d{9,15}$/.test(v.replace(/\D/g, "")),
      "Nomor WhatsApp belum benar",
    ),
  location: z.string().trim().min(3, "Mohon isi lokasi proyek").max(200, "Lokasi terlalu panjang"),
  canopy_type: z.enum(CANOPY_TYPES, { error: "Pilih jenis kanopi" }),
  dimensions: z.string().trim().max(100, "Ukuran terlalu panjang"),
  message: z.string().trim().max(2000, "Pesan terlalu panjang"),
});

export type Inquiry = z.infer<typeof inquirySchema>;

export function readInquiry(form: FormData) {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value : "";
  };
  return {
    name: text("name"),
    whatsapp: text("whatsapp"),
    location: text("location"),
    canopy_type: text("canopy_type"),
    dimensions: text("dimensions"),
    message: text("message"),
  };
}
