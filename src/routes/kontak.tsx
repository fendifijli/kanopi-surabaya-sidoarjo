import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { Contact } from "@/components/site/contact";
import { PageError, PageNotFound } from "@/components/site/page-error";
import { SiteShell } from "@/components/site/site-shell";
import { pageMeta } from "@/lib/head";
import { siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/kontak")({
  validateSearch: (search: Record<string, unknown>): { jenis?: string } =>
    typeof search["jenis"] === "string" ? { jenis: search["jenis"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => ({
    meta: pageMeta(
      "Konsultasi Kanopi Gratis | KANOPI STUDIO",
      "Kirim kebutuhan kanopi Anda untuk konsultasi dan survei lokasi gratis di Surabaya, Sidoarjo, dan sekitarnya.",
    ),
  }),
  component: ContactPage,
  errorComponent: PageError,
  notFoundComponent: PageNotFound,
});

function ContactPage() {
  const { settings } = useSuspenseQuery(siteQuery).data;
  const { jenis } = Route.useSearch();
  return (
    <SiteShell>
      <Contact key={jenis ?? ""} settings={settings} defaultType={jenis} heading="h1" />
    </SiteShell>
  );
}
