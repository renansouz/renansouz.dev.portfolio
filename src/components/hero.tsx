"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useIntroDone } from "@/lib/intro";
import { whatsappLink } from "@/lib/site";
import { ChatIcon } from "./chat-icon";
import { Portrait } from "./portrait";
import { SplitReveal } from "./split-reveal";

type HeroText = {
  eyebrow: string;
  titleA: string;
  titleB: string;
  titleHighlight: string;
  sub: string;
  ctaPrimary: string;
  ctaSecondary: string;
  proofProjects: string;
  proofCountries: string;
  deliveredTo: string;
  flagsLabel: string;
  steps: string[];
  tags: string[];
  reveal: string;
  revealTouch: string;
};

const EASE = [0.22, 1, 0.36, 1] as const;

// Cores das etiquetas, no espírito das do Winkie, com a paleta Baía
const TAG_STYLE = [
  "bg-ocean text-sand",
  "bg-sand text-ocean border border-ocean/20",
  "bg-[#DCE6E9] text-ocean",
  "bg-ocean-2 text-sand",
  // IA por último e em destaque: é o que mais aparece nos sistemas
  "bg-sun text-ocean",
];

export function Hero({
  t,
  proof,
  waMessage,
  projectsHref,
}: {
  t: HeroText;
  proof: { projects: number; countries: number; flags: string[] };
  waMessage: string;
  projectsHref: string;
}) {
  const ready = useIntroDone();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const portraitY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const discY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: ready ? { opacity: 1, y: 0 } : {},
    transition: { duration: 0.8, delay, ease: EASE },
  });

  return (
    <section ref={ref} className="paper-grid relative isolate overflow-hidden" aria-labelledby="hero-title">
      <div className="mx-auto grid max-w-[1400px] items-center gap-6 px-5 pb-10 pt-28 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-4 lg:pb-0 lg:pt-[clamp(6.5rem,13svh,8.5rem)]">
        {/* texto */}
        <div className="relative z-20 max-w-[38rem] lg:pb-16">
          <motion.p className="mb-5 font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-muted" {...fadeUp(0.3)}>
            {t.eyebrow}
          </motion.p>
          <h1 id="hero-title" className="font-display text-[clamp(2.4rem,4.5vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.04em]">
            <SplitReveal text={t.titleA} show={ready} delay={0.35} className="block" />
            <span className="block">
              <SplitReveal text={t.titleB} show={ready} delay={0.55} />{" "}
              <span className="relative inline-block">
                <SplitReveal text={t.titleHighlight} show={ready} delay={0.65} />
                <svg viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-[0.1em] left-0 -z-10 h-[0.4em] w-full text-sun" aria-hidden>
                  <motion.path
                    d="M4 16 C 60 6, 140 4, 296 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="14"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={ready ? { pathLength: 1 } : {}}
                    transition={{ duration: 0.8, delay: 1.2, ease: [0.65, 0, 0.35, 1] }}
                  />
                </svg>
              </span>
            </span>
          </h1>
          <motion.p className="mt-6 max-w-[32rem] text-[16px] leading-relaxed text-muted sm:text-[17px]" {...fadeUp(0.85)}>
            {t.sub}
          </motion.p>
          <motion.div className="mt-8 flex flex-wrap gap-3" {...fadeUp(1)}>
            <a
              href={whatsappLink(waMessage)}
              target="_blank"
              rel="noopener"
              className="group inline-flex items-center gap-2.5 rounded-2xl bg-ocean px-6 py-3.5 text-[15px] font-semibold text-sand shadow-[0_14px_30px_-16px_rgba(14,42,58,.9)] transition-transform hover:-translate-y-0.5"
            >
              <ChatIcon className="h-5 w-5" />
              {t.ctaPrimary}
            </a>
            <a
              href={projectsHref}
              className="group inline-flex items-center gap-2 rounded-2xl bg-sun px-6 py-3.5 text-[15px] font-semibold text-ocean transition-transform hover:-translate-y-0.5"
            >
              {t.ctaSecondary}
              <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>
                →
              </span>
            </a>
          </motion.div>

          {/* prova */}
          <motion.div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-line pt-6" {...fadeUp(1.15)}>
            <div className="flex gap-7">
              <div>
                <div className="font-display text-4xl font-bold tracking-[-0.04em]">{proof.projects}+</div>
                <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{t.proofProjects}</div>
              </div>
              <div>
                <div className="font-display text-4xl font-bold tracking-[-0.04em]">{proof.countries}</div>
                <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{t.proofCountries}</div>
              </div>
            </div>
            <div>
              <span className="flex -space-x-1.5 text-lg" role="img" aria-label={t.flagsLabel} title={t.flagsLabel}>
                {proof.flags.map((f) => (
                  <span key={f} className="grid h-9 w-9 place-items-center rounded-full border-2 border-sand bg-sand-2">
                    {f}
                  </span>
                ))}
              </span>
              <div className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{t.deliveredTo}</div>
            </div>
          </motion.div>
        </div>

        {/* retrato */}
        <div className="relative z-10 mx-auto w-full max-w-[520px] self-end lg:max-w-none">
          <motion.div
            aria-hidden
            className="absolute bottom-[8%] left-1/2 -z-10 aspect-square w-[78%] -translate-x-1/2 rounded-full bg-sun/90"
            style={{ y: discY }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={ready ? { scale: 1, opacity: 1 } : {}}
            transition={{ duration: 1.3, ease: EASE, delay: 0.05 }}
          />
          <motion.div style={{ y: portraitY }} className="relative mx-auto w-[min(100%,560px)] lg:w-auto lg:max-w-[560px]">
            <Portrait play={ready} revealLabel={t.reveal} className="mx-auto w-full lg:h-[min(74svh,680px)] lg:w-auto" />
          </motion.div>

          {/* etiquetas, agrupadas como no Winkie */}
          <div className="pointer-events-none absolute bottom-[7%] right-0 z-20 flex max-w-[300px] flex-wrap justify-end gap-2 sm:right-[2%]">
            {t.tags.map((tag, i) => (
              <motion.span
                key={tag}
                className={`rounded-full px-3.5 py-2 text-[12px] font-semibold shadow-[0_10px_24px_-14px_rgba(14,42,58,.6)] ${TAG_STYLE[i % TAG_STYLE.length]}`}
                initial={{ opacity: 0, scale: 0.6, y: 12 }}
                animate={ready ? { opacity: 1, scale: 1, y: 0 } : {}}
                transition={{ delay: 1.3 + i * 0.09, type: "spring", stiffness: 360, damping: 20 }}
              >
                {tag}
              </motion.span>
            ))}
          </div>

          {/* desenha · desenvolve · entrega, à mão */}
          <motion.div
            className="font-hand pointer-events-none absolute right-[4%] top-[3%] z-20 hidden whitespace-nowrap pr-2 text-right text-[24px] leading-[0.95] text-ocean sm:block lg:hidden xl:block xl:text-[27px]"
            initial={{ opacity: 0, rotate: -4 }}
            animate={ready ? { opacity: 1, rotate: -6 } : {}}
            transition={{ duration: 0.6, delay: 1.5 }}
          >
            {t.steps.map((s, i) => (
              <motion.span
                key={s}
                className="block"
                initial={{ opacity: 0, x: 12 }}
                animate={ready ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 1.6 + i * 0.25, duration: 0.5, ease: EASE }}
              >
                {s}
              </motion.span>
            ))}
            <svg viewBox="0 0 80 50" className="ml-auto mr-10 mt-1 h-10 w-16 text-ocean" aria-hidden>
              <motion.path
                d="M70 4 C 60 30, 40 40, 10 42 M10 42 L 20 34 M10 42 L 21 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={ready ? { pathLength: 1 } : {}}
                transition={{ duration: 0.8, delay: 2.4, ease: "easeInOut" }}
              />
            </svg>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
