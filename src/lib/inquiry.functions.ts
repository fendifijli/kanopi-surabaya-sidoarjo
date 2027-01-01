import { notifyOwner } from "@lovable.dev/email-js";
import { createServerFn } from "@tanstack/react-start";

import {
  inquirySchema,
  MAX_PHOTO_BYTES,
  MAX_PHOTOS,
  PHOTO_EXTENSIONS,
  readInquiry,
} from "./inquiry-schema";

export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator((form: unknown) => {
    if (!(form instanceof FormData)) throw new Error("Formulir tidak valid");
    const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (photos.length > MAX_PHOTOS) throw new Error("Terlalu banyak foto");
    for (const photo of photos) {
      if (!PHOTO_EXTENSIONS[photo.type] || photo.size > MAX_PHOTO_BYTES) {
        throw new Error("Foto tidak didukung");
      }
    }
    return {
      inquiry: inquirySchema.parse(readInquiry(form)),
      photos,
      trap: Boolean(form.get("website")),
    };
  })
  .handler(async ({ data: { inquiry, photos, trap } }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();

    const uploaded = await Promise.all(
      (trap ? [] : photos).map(async (photo, i) => {
        const path = `${id}/${i + 1}.${PHOTO_EXTENSIONS[photo.type]}`;
        const { error } = await supabaseAdmin.storage
          .from("inquiry-photos")
          .upload(path, await photo.arrayBuffer(), { contentType: photo.type });
        if (error) console.error("inquiry photo upload failed", error);
        return error ? null : path;
      }),
    );
    const photoPaths = uploaded.filter((path) => path !== null);

    const { error } = await supabaseAdmin
      .from("inquiries")
      .insert({ id, ...inquiry, photo_paths: photoPaths });
    if (error) {
      console.error("inquiry insert failed", error);
      return { ok: false as const };
    }
    if (trap) return { ok: true as const, missingPhotos: 0 };

    // Emails the project's owner on every run, in the preview too.
    await notifyOwner(
      {
        subject: "Permintaan konsultasi kanopi baru",
        text: [
          `Nama: ${inquiry.name}`,
          `WhatsApp: ${inquiry.whatsapp}`,
          `Lokasi: ${inquiry.location}`,
          `Jenis kanopi: ${inquiry.canopy_type}`,
          `Ukuran: ${inquiry.dimensions || "-"}`,
          `Foto: ${photoPaths.length}`,
          "",
          inquiry.message || "(tanpa pesan tambahan)",
        ].join("\n"),
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `inquiry-${id}` },
    );
    return { ok: true as const, missingPhotos: photos.length - photoPaths.length };
  });
