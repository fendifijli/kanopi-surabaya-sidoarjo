import { createServerFn } from "@tanstack/react-start";

import { PROJECT_BUCKET, storagePath } from "./storage-path";

const DAY = 60 * 60 * 24;

/** Everything the public pages show: published rows only, read as an anonymous visitor. */
export const getSite = createServerFn({ method: "GET" }).handler(async () => {
  const { supabasePublic, supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [projects, testimonials, faqs, settings] = await Promise.all([
    supabasePublic
      .from("projects")
      .select("id, slug, title, location, canopy_type, material, description, photos")
      .order("sort_order")
      .order("id"),
    supabasePublic
      .from("testimonials")
      .select("id, customer_name, review, location, photo_url")
      .order("sort_order")
      .order("id"),
    supabasePublic.from("faqs").select("id, question, answer").order("sort_order").order("id"),
    supabasePublic
      .from("site_settings")
      .select(
        "whatsapp, email, instagram_url, address_surabaya, address_sidoarjo, service_area, before_url, after_url, before_label, after_label",
      )
      .eq("id", 1)
      .single(),
  ]);
  const error = projects.error ?? testimonials.error ?? faqs.error ?? settings.error;
  if (error || !settings.data) {
    console.error("getSite failed", error);
    throw new Error("Konten situs tidak dapat dimuat");
  }

  const photos = [
    ...(projects.data ?? []).flatMap((p) => p.photos),
    ...(testimonials.data ?? []).map((t) => t.photo_url),
    settings.data.before_url,
    settings.data.after_url,
  ];
  const paths = [...new Set(photos.flatMap((p) => (p && storagePath(p)) || []))];
  const signed = new Map<string, string>();
  if (paths.length > 0) {
    const { data, error: signError } = await supabaseAdmin.storage
      .from(PROJECT_BUCKET)
      .createSignedUrls(paths, 7 * DAY);
    if (signError) console.error("signing project photos failed", signError);
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) signed.set(item.path, item.signedUrl);
    }
  }
  const resolve = (photo: string | null) => {
    if (!photo) return null;
    const path = storagePath(photo);
    return path ? (signed.get(path) ?? null) : photo;
  };

  return {
    projects: (projects.data ?? []).map((p) => ({
      ...p,
      photos: p.photos.flatMap((photo) => resolve(photo) ?? []),
    })),
    testimonials: (testimonials.data ?? []).map((t) => ({ ...t, photo_url: resolve(t.photo_url) })),
    faqs: faqs.data ?? [],
    settings: {
      ...settings.data,
      before_url: resolve(settings.data.before_url),
      after_url: resolve(settings.data.after_url),
    },
  };
});

export type Site = Awaited<ReturnType<typeof getSite>>;
export type SiteProject = Site["projects"][number];
