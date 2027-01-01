import type { Site } from "@/lib/site.functions";

import { ImageReveal, Reveal } from "./reveal";
import { SiteImage } from "./site-image";

/** Shows only reviews the owner entered; with none, the section stays off the page. */
export function Testimonials({ testimonials }: { testimonials: Site["testimonials"] }) {
  if (testimonials.length === 0) return null;
  return (
    <section className="shell py-24 md:py-36" aria-labelledby="testimoni-judul">
      <h2 id="testimoni-judul" className="display-lg mb-12 max-w-2xl md:mb-20">
        Cerita dari pemilik rumah
      </h2>
      <div className="space-y-16 md:space-y-24">
        {testimonials.map((t) => (
          <figure
            key={t.id}
            className={t.photo_url ? "grid gap-8 md:grid-cols-2 md:items-center md:gap-16" : ""}
          >
            {t.photo_url && (
              <ImageReveal className="aspect-[4/3] overflow-hidden">
                <SiteImage
                  src={t.photo_url}
                  alt={`Proyek kanopi ${t.customer_name}`}
                  loading="lazy"
                  className="size-full object-cover"
                />
              </ImageReveal>
            )}
            <Reveal className="max-w-3xl">
              <blockquote className="display-md whitespace-pre-line font-display">
                “{t.review}”
              </blockquote>
              <figcaption className="mt-6">
                <span className="font-semibold">{t.customer_name}</span>
                {t.location && <span className="text-muted-foreground"> · {t.location}</span>}
              </figcaption>
            </Reveal>
          </figure>
        ))}
      </div>
    </section>
  );
}
