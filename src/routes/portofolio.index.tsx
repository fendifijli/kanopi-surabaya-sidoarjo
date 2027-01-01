import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PageError, PageNotFound } from "@/components/site/page-error";
import { PortfolioGrid } from "@/components/site/portfolio-grid";
import { SiteShell } from "@/components/site/site-shell";
import { pageMeta } from "@/lib/head";
import { siteQuery } from "@/lib/site-query";

export const Route = createFileRoute("/portofolio/")({
  validateSearch: (search: Record<string, unknown>): { jenis?: string } =>
    typeof search["jenis"] === "string" ? { jenis: search["jenis"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => ({
    meta: pageMeta(
      "Portofolio Proyek Kanopi | KANOPI STUDIO",
      "Foto hasil pemasangan kanopi carport, besi minimalis, Alderon, dan polycarbonate di Surabaya, Sidoarjo, dan sekitarnya.",
    ),
  }),
  component: PortfolioPage,
  errorComponent: PageError,
  notFoundComponent: PageNotFound,
});

function PortfolioPage() {
  const { projects } = useSuspenseQuery(siteQuery).data;
  const { jenis } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SiteShell>
      <div className="dark bg-background py-16 text-foreground md:py-24">
        <div className="mx-auto max-w-[110rem] px-5 md:px-8">
          <h1 className="display-xl mb-10">Portofolio</h1>
          <PortfolioGrid
            projects={projects}
            filter={jenis}
            onFilter={(type) =>
              void navigate({
                search: type ? { jenis: type } : {},
                replace: true,
                resetScroll: false,
              })
            }
          />
        </div>
      </div>
    </SiteShell>
  );
}
