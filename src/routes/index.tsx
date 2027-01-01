import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { BeforeAfter } from "@/components/site/before-after";
import { Contact } from "@/components/site/contact";
import { FaqList } from "@/components/site/faq-list";
import { Hero } from "@/components/site/hero";
import { PageError, PageNotFound } from "@/components/site/page-error";
import { PortfolioGrid } from "@/components/site/portfolio-grid";
import { Process } from "@/components/site/process";
import { Reveal } from "@/components/site/reveal";
import { Services } from "@/components/site/services";
import { SiteShell } from "@/components/site/site-shell";
import { Testimonials } from "@/components/site/testimonials";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/head";
import { siteQuery } from "@/lib/site-query";
import { normalizeWhatsapp } from "@/lib/whatsapp";

const DESCRIPTION =
  "Jasa kanopi premium di Surabaya dan Sidoarjo: besi minimalis, kaca, Alderon, polycarbonate, dan carport. Survei gratis tanpa DP.";

const FACTS = [
  { term: "Mulai dari", value: "Rp170.000 / m²" },
  { term: "Survei lokasi", value: "Gratis, tanpa DP" },
  { term: "Garansi servis", value: "6 bulan" },
];

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: pageMeta("KANOPI STUDIO | Jasa Kanopi Premium Surabaya & Sidoarjo", DESCRIPTION),
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "HomeAndConstructionBusiness",
              name: "KANOPI STUDIO",
              slogan: "Bukan Sekadar Kanopi. Ini Wajah Rumah Anda.",
              description: DESCRIPTION,
              telephone: `+${normalizeWhatsapp(loaderData.settings.whatsapp)}`,
              email: loaderData.settings.email,
              priceRange: "Mulai Rp170.000/m²",
              address: [
                { street: loaderData.settings.address_surabaya, city: "Surabaya" },
                { street: loaderData.settings.address_sidoarjo, city: "Sidoarjo" },
              ]
                .filter((a) => a.street)
                .map((a) => ({
                  "@type": "PostalAddress",
                  streetAddress: a.street,
                  addressLocality: a.city,
                  addressRegion: "Jawa Timur",
                  addressCountry: "ID",
                })),
              areaServed: loaderData.settings.service_area,
              sameAs: [loaderData.settings.instagram_url].filter(Boolean),
            }).replace(/</g, "\\u003c"),
          },
        ]
      : [],
  }),
  component: Index,
  errorComponent: PageError,
  notFoundComponent: PageNotFound,
});

function Index() {
  const { projects, testimonials, faqs, settings } = useSuspenseQuery(siteQuery).data;
  const [filter, setFilter] = useState<string>();

  return (
    <SiteShell overlay>
      <Hero />

      <section className="shell py-24 md:py-36" aria-label="Tentang kami">
        <Reveal>
          <p className="display-lg max-w-[22ch] font-display">
            Bukan Sekadar Kanopi. Ini Wajah Rumah Anda.
          </p>
        </Reveal>
        <dl className="mt-14 grid gap-8 border-t pt-8 sm:grid-cols-3">
          {FACTS.map((fact) => (
            <div key={fact.term}>
              <dt className="text-muted-foreground">{fact.term}</dt>
              <dd className="display-md mt-1 font-display">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Services />

      <section
        className="dark bg-background py-20 text-foreground md:py-32"
        aria-labelledby="portofolio-judul"
      >
        <div className="mx-auto max-w-[110rem] px-5 md:px-8">
          <Reveal className="mb-8">
            <h2 id="portofolio-judul" className="display-lg max-w-3xl">
              Karya yang sudah berdiri
            </h2>
          </Reveal>
          <PortfolioGrid projects={projects} filter={filter} onFilter={setFilter} limit={9} />
          <div className="mt-10 flex justify-center">
            <Button asChild variant="line" size="xl">
              <Link to="/portofolio">Semua proyek</Link>
            </Button>
          </div>
        </div>
      </section>

      <BeforeAfter settings={settings} />
      <Process />
      <Testimonials testimonials={testimonials} />

      <section
        className="shell grid gap-10 py-24 md:py-36 lg:grid-cols-[1fr_1.6fr] lg:gap-20"
        aria-labelledby="faq-judul"
      >
        <h2 id="faq-judul" className="display-lg">
          Yang sering ditanyakan
        </h2>
        <FaqList faqs={faqs} />
      </section>

      <Contact settings={settings} />
    </SiteShell>
  );
}
