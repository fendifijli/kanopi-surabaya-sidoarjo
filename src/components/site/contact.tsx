import type { Site } from "@/lib/site.functions";

import { InquiryForm } from "./inquiry-form";

export function Contact({
  settings,
  defaultType,
  heading: Heading = "h2",
}: {
  settings: Site["settings"];
  defaultType?: string | undefined;
  heading?: "h1" | "h2";
}) {
  return (
    <section
      id="konsultasi"
      className="dark bg-background py-20 text-foreground md:py-32"
      aria-labelledby="kontak-judul"
    >
      <div className="shell grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-24">
        <div>
          <Heading id="kontak-judul" className="display-lg">
            Mari bicarakan wajah baru rumah Anda
          </Heading>
          <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
            Konsultasi dan survei lokasi gratis, tanpa DP. Ceritakan kebutuhan Anda, kami bantu
            menentukan desain dan material yang tepat.
          </p>
          <dl className="mt-10 space-y-6">
            {settings.address_surabaya && (
              <div>
                <dt className="text-gold">Workshop Surabaya</dt>
                <dd className="mt-1">{settings.address_surabaya}</dd>
              </div>
            )}
            {settings.address_sidoarjo && (
              <div>
                <dt className="text-gold">Workshop Sidoarjo</dt>
                <dd className="mt-1">{settings.address_sidoarjo}</dd>
              </div>
            )}
          </dl>
        </div>
        <InquiryForm whatsapp={settings.whatsapp} defaultType={defaultType} />
      </div>
    </section>
  );
}
