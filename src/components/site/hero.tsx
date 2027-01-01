import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import heroMobile from "@/assets/hero-rumah-senja-mobile.webp.asset.json";
import hero from "@/assets/hero-rumah-senja.webp.asset.json";
import { Button } from "@/components/ui/button";

import { SiteImage } from "./site-image";

const LINES = ["Kami Tidak Hanya Membangun Kanopi.", "Kami Mengubah Tampilan Rumah."];
const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <section
      ref={ref}
      className="dark relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-background text-foreground"
    >
      <motion.div className="absolute inset-0 -z-20" style={reduced ? {} : { y }}>
        <picture>
          <source media="(max-width: 767px)" srcSet={heroMobile.url} />
          <SiteImage
            src={hero.url}
            alt="Rumah mewah modern dengan kanopi besi elegan saat senja"
            width={2048}
            height={1152}
            fetchPriority="high"
            className="h-[72%] w-full object-cover object-[50%_60%] md:h-full md:object-[70%_50%]"
          />
        </picture>
      </motion.div>
      <div
        className="absolute inset-0 -z-10 bg-linear-to-t from-background from-28% via-background/45 via-50% to-transparent to-75% md:bg-linear-to-r md:from-background/85 md:from-0% md:via-background/35 md:via-40% md:to-65%"
        aria-hidden="true"
      />
      <div className="shell pt-28 pb-24 md:pb-20">
        <h1 className="display-xl max-w-[17ch] md:max-w-[15ch]">
          {LINES.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.12em]">
              <motion.span
                className={i === 1 ? "block text-gold" : "block"}
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: 0.15 + i * 0.18, ease: EASE }}
              >
                {line}{" "}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.65, ease: EASE }}
        >
          <p className="mt-5 max-w-md text-base leading-relaxed text-foreground/85 md:text-lg">
            Solusi kanopi modern dengan desain presisi, material berkualitas, dan pengerjaan
            profesional.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="gold" size="xl">
              <Link to="/portofolio">LIHAT PORTOFOLIO</Link>
            </Button>
            <Button asChild variant="line" size="xl">
              <Link to="/kontak">KONSULTASI GRATIS</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
