import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";

import type { SiteProject } from "@/lib/site.functions";
import { cn } from "@/lib/utils";

import { SiteImage } from "./site-image";

const ASPECTS = ["aspect-[4/5]", "aspect-[3/2]", "aspect-square", "aspect-[3/2]", "aspect-[5/6]"];

export function PortfolioGrid({
  projects,
  filter,
  onFilter,
  limit,
}: {
  projects: SiteProject[];
  filter: string | undefined;
  onFilter: (type: string | undefined) => void;
  limit?: number;
}) {
  const types = [...new Set(projects.map((p) => p.canopy_type))];
  const active = filter && types.includes(filter) ? filter : undefined;
  const shown = projects.filter((p) => !active || p.canopy_type === active).slice(0, limit);

  return (
    <>
      <div
        className="-mx-5 mb-8 flex gap-7 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0"
        role="group"
        aria-label="Saring jenis kanopi"
      >
        {[undefined, ...types].map((type) => (
          <button
            key={type ?? "semua"}
            type="button"
            aria-pressed={active === type}
            onClick={() => onFilter(type)}
            className={cn(
              "min-h-11 shrink-0 cursor-pointer border-b-2 transition-colors",
              active === type
                ? "border-gold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {type?.replace("Kanopi ", "") ?? "Semua"}
          </button>
        ))}
      </div>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 lg:gap-5">
        <AnimatePresence mode="popLayout">
          {shown.map((project, i) => (
            <motion.article
              key={`${active ?? "semua"}-${project.id}`}
              className="mb-4 break-inside-avoid lg:mb-5"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.08 }}
            >
              <Link
                to="/portofolio/$slug"
                params={{ slug: project.slug }}
                className="group relative block overflow-hidden"
              >
                <div className={cn("bg-secondary", ASPECTS[i % ASPECTS.length])}>
                  {project.photos[0] && (
                    <SiteImage
                      src={project.photos[0]}
                      alt={`${project.title}, ${project.canopy_type}`}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <div className="dark absolute inset-x-0 bottom-0 bg-linear-to-t from-background/90 to-transparent px-5 pt-16 pb-5 text-foreground">
                  <h3 className="text-2xl leading-tight">{project.title}</h3>
                  <p className="mt-1 text-sm text-foreground/80">
                    {project.canopy_type} · {project.location}
                  </p>
                </div>
              </Link>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      {shown.length === 0 && <p className="py-16 text-muted-foreground">Belum ada proyek.</p>}
    </>
  );
}
