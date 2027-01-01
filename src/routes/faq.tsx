import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { FaqList } from "@/components/site/faq-list";
import { PageError, PageNotFound } from "@/components/site/page-error";
import { SiteShell } from "@/components/site/site-shell";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/head";
import { siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/faq")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => ({
    meta: pageMeta(
      "FAQ Harga, Material & Garansi Kanopi | KANOPI STUDIO",
      "Jawaban seputar harga kanopi per meter, material, lama pemasangan, survei lokasi, desain custom, garansi, dan area layanan.",
    ),
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: loaderData.faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            }).replace(/</g, "\\u003c"),
          },
        ]
      : [],
  }),
  component: FaqPage,
  errorComponent: PageError,
  notFoundComponent: PageNotFound,
});

function FaqPage() {
  const { faqs } = useSuspenseQuery(siteQuery).data;
  return (
    <SiteShell>
      <div className="shell grid gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div>
          <h1 className="display-xl">Pertanyaan umum</h1>
          <p className="mt-6 max-w-sm leading-relaxed text-muted-foreground">
            Belum menemukan jawabannya? Sampaikan langsung, konsultasinya gratis.
          </p>
          <Button asChild size="xl" className="mt-8">
            <Link to="/kontak">Konsultasi gratis</Link>
          </Button>
        </div>
        <FaqList faqs={faqs} />
      </div>
    </SiteShell>
  );
}
