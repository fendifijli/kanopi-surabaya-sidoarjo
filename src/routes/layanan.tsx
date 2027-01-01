import { createFileRoute, Link } from "@tanstack/react-router";

import { PageError, PageNotFound } from "@/components/site/page-error";
import { Process } from "@/components/site/process";
import { ImageReveal, Reveal } from "@/components/site/reveal";
import { SiteShell } from "@/components/site/site-shell";
import { Button } from "@/components/ui/button";
import { SERVICES } from "@/lib/content";
import { pageMeta } from "@/lib/head";
import { siteQuery } from "@/lib/site-query";
import { cn } from "@/lib/utils";

import { SiteImage } from "@/components/site/site-image";

export const Route = createFileRoute("/layanan")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => ({
    meta: pageMeta(
      "Layanan Kanopi Besi, Kaca, Alderon & Carport | KANOPI STUDIO",
      "Pilihan kanopi besi minimalis, kaca, Alderon, polycarbonate, carport, dan komersial yang dirancang sesuai bangunan Anda.",
    ),
  }),
  component: ServicesPage,
  errorComponent: PageError,
  notFoundComponent: PageNotFound,
});

function ServicesPage() {
  return (
    <SiteShell>
      <div className="shell py-16 md:py-24">
        <h1 className="display-xl max-w-[18ch]">Kanopi yang dirancang mengikuti bangunannya</h1>
        <div className="mt-16 space-y-20 md:mt-24 md:space-y-32">
          {SERVICES.map((service, i) => (
            <section
              key={service.type}
              id={service.anchor}
              className="grid gap-8 md:grid-cols-12 md:items-center md:gap-14"
            >
              <ImageReveal
                className={cn(
                  "aspect-[4/3] overflow-hidden md:col-span-7",
                  i % 2 === 1 && "md:order-2",
                )}
              >
                <SiteImage
                  src={service.image}
                  alt={service.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="size-full object-cover"
                />
              </ImageReveal>
              <Reveal className="md:col-span-5">
                <h2 className="display-lg">{service.type}</h2>
                <p className="mt-5 text-lg leading-relaxed">{service.summary}</p>
                <p className="mt-3 leading-relaxed text-muted-foreground">{service.detail}</p>
                <Button asChild size="xl" className="mt-8">
                  <Link to="/kontak" search={{ jenis: service.type }}>
                    Konsultasikan desain ini
                  </Link>
                </Button>
              </Reveal>
            </section>
          ))}
        </div>
      </div>
      <Process />
    </SiteShell>
  );
}
