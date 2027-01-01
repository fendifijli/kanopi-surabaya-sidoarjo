import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { PageError, PageNotFound } from "@/components/site/page-error";
import { ImageReveal } from "@/components/site/reveal";
import { SiteShell } from "@/components/site/site-shell";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/head";
import { siteQuery } from "@/lib/site-query";
import { SiteImage } from "@/components/site/site-image";

export const Route = createFileRoute("/portofolio/$slug")({
  loader: async ({ context, params }) => {
    const { projects } = await context.queryClient.ensureQueryData(siteQuery);
    const project = projects.find((p) => p.slug === params.slug);
    if (!project) throw notFound();
    return { project };
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: pageMeta(
            `${loaderData.project.title} | KANOPI STUDIO`,
            `${loaderData.project.canopy_type}, ${loaderData.project.location}. ${loaderData.project.description}`.slice(
              0,
              160,
            ),
          ),
        }
      : { meta: [{ title: "Proyek | KANOPI STUDIO" }, { name: "robots", content: "noindex" }] },
  component: ProjectPage,
  errorComponent: PageError,
  notFoundComponent: PageNotFound,
});

function ProjectPage() {
  const { slug } = Route.useParams();
  const { projects } = useSuspenseQuery(siteQuery).data;
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) return <PageNotFound />;
  const next = projects[(index + 1) % projects.length];
  const [cover, ...rest] = project.photos;
  const details = [
    { term: "Lokasi", value: project.location },
    { term: "Jenis", value: project.canopy_type },
    { term: "Material", value: project.material },
  ].filter((d) => d.value);

  return (
    <SiteShell>
      <article className="shell py-10 md:py-16">
        <Link
          to="/portofolio"
          className="inline-flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Semua proyek
        </Link>
        <h1 className="display-xl mt-4">{project.title}</h1>
        {cover && (
          <ImageReveal className="mt-8 aspect-[4/3] overflow-hidden md:mt-12 md:aspect-[2/1]">
            <SiteImage
              src={cover}
              alt={`${project.title}, tampak utama`}
              fetchPriority="high"
              className="size-full object-cover"
            />
          </ImageReveal>
        )}
        <div className="grid gap-10 py-12 md:grid-cols-[1.4fr_1fr] md:gap-20 md:py-20">
          <p className="display-md font-display">{project.description}</p>
          <dl className="divide-y border-y">
            {details.map((d) => (
              <div key={d.term} className="grid grid-cols-[6rem_1fr] gap-4 py-4">
                <dt className="text-muted-foreground">{d.term}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {rest.length > 0 && (
          <div className="gap-5 sm:columns-2">
            {rest.map((photo, i) => (
              <SiteImage
                key={photo}
                src={photo}
                alt={`${project.title}, foto ${i + 2}`}
                loading="lazy"
                className="mb-5 max-h-[85svh] min-h-60 w-full break-inside-avoid bg-secondary object-cover"
              />
            ))}
          </div>
        )}
        <div className="mt-12 flex flex-col gap-4 border-t pt-10 sm:flex-row sm:items-center sm:justify-between">
          <Button asChild size="xl">
            <Link to="/kontak" search={{ jenis: project.canopy_type }}>
              Saya ingin kanopi seperti ini
            </Link>
          </Button>
          {next && next.id !== project.id && (
            <Link
              to="/portofolio/$slug"
              params={{ slug: next.slug }}
              className="py-3 font-display text-2xl hover:text-gold-deep"
            >
              Berikutnya: {next.title}
            </Link>
          )}
        </div>
      </article>
    </SiteShell>
  );
}
