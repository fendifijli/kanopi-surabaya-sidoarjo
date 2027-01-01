import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { SERVICES } from "@/lib/content";
import { cn } from "@/lib/utils";

import { ImageReveal, Reveal } from "./reveal";
import { SiteImage } from "./site-image";

const LAYOUT = [
  { span: "md:col-span-7", aspect: "aspect-[4/3]" },
  { span: "md:col-span-5 md:mt-28", aspect: "aspect-[4/5]" },
  { span: "md:col-span-5", aspect: "aspect-[4/5]" },
  { span: "md:col-span-7 md:mt-28", aspect: "aspect-[4/3]" },
  { span: "md:col-span-4", aspect: "aspect-[3/4]" },
  { span: "md:col-span-8 md:mt-20", aspect: "aspect-[3/2]" },
] as const;

export function Services() {
  return (
    <section className="shell pb-24 md:pb-36" aria-labelledby="layanan-judul">
      <Reveal className="mb-12 max-w-2xl md:mb-20">
        <h2 id="layanan-judul" className="display-lg">
          Enam karakter kanopi, satu standar pengerjaan
        </h2>
      </Reveal>
      <div className="grid gap-x-8 gap-y-14 md:grid-cols-12 md:gap-y-20 lg:gap-x-12">
        {SERVICES.map((service, i) => {
          const layout = LAYOUT[i % LAYOUT.length] ?? LAYOUT[0];
          return (
            <article key={service.type} className={cn("group", layout.span)}>
              <ImageReveal className={cn("overflow-hidden", layout.aspect)}>
                <SiteImage
                  src={service.image}
                  alt={service.alt}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                />
              </ImageReveal>
              <Reveal className="mt-6">
                <h3 className="display-md">{service.type}</h3>
                <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
                  {service.summary}
                </p>
                <Link
                  to="/kontak"
                  search={{ jenis: service.type }}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-gold-deep"
                >
                  Konsultasikan
                  <span className="sr-only"> {service.type}</span>
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Reveal>
            </article>
          );
        })}
      </div>
    </section>
  );
}
