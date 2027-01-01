import { motion } from "motion/react";

import { PROCESS } from "@/lib/content";

/** Six steps drawn as a canopy: one sloped roof line carried by a post per step. */
export function Process() {
  return (
    <section className="bg-card py-24 md:py-36" aria-labelledby="proses-judul">
      <div className="shell">
        <h2 id="proses-judul" className="display-lg max-w-2xl">
          Dari percakapan pertama sampai serah terima
        </h2>
        <div className="relative mt-12 md:mt-20">
          <svg
            className="absolute inset-x-0 top-0 hidden h-32 w-full text-gold lg:block"
            viewBox="0 0 1200 128"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.path
              d="M0 4 1200 124"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <ol className="relative grid lg:grid-cols-6">
            {PROCESS.map((step, i) => (
              <motion.li
                key={step.title}
                className="relative border-l border-gold pb-10 pl-6 last:pb-0 lg:border-l-0 lg:pt-40 lg:pr-5 lg:pb-12 lg:pl-5"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, delay: i * 0.12 }}
              >
                <span
                  className="absolute bottom-0 left-0 hidden w-px bg-gold lg:block"
                  style={{ top: 4 + i * 20 }}
                  aria-hidden="true"
                />
                <p className="font-display text-4xl text-gold-deep">{i + 1}</p>
                <h3 className="mt-2 text-2xl">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
