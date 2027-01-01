import { MoveHorizontal } from "lucide-react";
import { useState } from "react";

import type { Site } from "@/lib/site.functions";

import { Reveal } from "./reveal";
import { SiteImage } from "./site-image";

export function BeforeAfter({ settings }: { settings: Site["settings"] }) {
  const [position, setPosition] = useState(50);
  if (!settings.before_url || !settings.after_url) return null;
  return (
    <section className="shell py-24 md:py-36" aria-labelledby="perbandingan-judul">
      <Reveal className="mb-10 grid gap-5 md:mb-14 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-16">
        <h2 id="perbandingan-judul" className="display-lg">
          Rumah yang sama, kesan yang berbeda
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Geser garis emas untuk membandingkan fasad tanpa kanopi dengan hasil setelah terpasang.
        </p>
      </Reveal>
      <div className="group relative aspect-[4/3] touch-pan-y overflow-hidden select-none md:aspect-[16/8]">
        <SiteImage
          src={settings.after_url}
          alt="Rumah setelah kanopi terpasang"
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
        <SiteImage
          src={settings.before_url}
          alt="Rumah sebelum kanopi terpasang"
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        />
        <span className="absolute bottom-4 left-4 bg-charcoal px-3 py-1.5 text-sm text-ivory">
          {settings.before_label}
        </span>
        <span className="absolute right-4 bottom-4 bg-gold px-3 py-1.5 text-sm text-charcoal">
          {settings.after_label}
        </span>
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-gold"
          style={{ left: `${position}%` }}
          aria-hidden="true"
        >
          <span className="absolute top-1/2 left-1/2 flex size-14 -translate-1/2 items-center justify-center rounded-full bg-gold text-charcoal group-has-focus-visible:ring-4 group-has-focus-visible:ring-ivory">
            <MoveHorizontal className="size-6" />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Geser perbandingan sebelum dan sesudah"
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
    </section>
  );
}
