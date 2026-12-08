"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Reveal } from "./reveal";

type Item = { name: string; problem: string; solution: string; note: string };

/**
 * Lista editorial em vez de cards: uma linha por serviço, abre ao passar o mouse ou clicar.
 * Contraste suave: só um fundo de areia mais escura na linha aberta.
 */
export function Services({ t }: { t: { kicker: string; title: string; problem: string; solution: string; items: Item[] } }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="servicos" className="scroll-mt-24 px-5 py-28 sm:px-8 lg:py-36">
      <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal>
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
              <span className="h-px w-8 bg-current" aria-hidden />
              {t.kicker}
            </p>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="font-display mt-4 text-[clamp(2.2rem,4.6vw,4rem)] font-bold leading-[0.95] tracking-[-0.04em]">{t.title}</h2>
          </Reveal>
        </div>

        <ul className="border-t border-ocean/15">
          {t.items.map((s, i) => {
            const active = open === i;
            return (
              <Reveal as="li" key={s.name} delay={i * 0.05} className="border-b border-ocean/15">
                <button
                  type="button"
                  aria-expanded={active}
                  onClick={() => setOpen(i)}
                  onMouseEnter={() => setOpen(i)}
                  className="group flex w-full items-center gap-5 py-7 text-left sm:gap-8"
                >
                  <span className={`font-mono text-xs transition-colors ${active ? "text-ocean" : "text-muted"}`}>0{i + 1}</span>
                  <span
                    className={`font-display flex-1 text-[clamp(1.6rem,3.2vw,2.8rem)] font-bold leading-none tracking-[-0.035em] transition-all duration-500 ${
                      active ? "translate-x-1 text-ocean" : "text-ocean/45 group-hover:text-ocean/70"
                    }`}
                  >
                    {s.name}
                  </span>
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-all duration-500 ${
                      active ? "rotate-45 border-sun bg-sun" : "border-ocean/20"
                    }`}
                    aria-hidden
                  >
                    +
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {active && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 pb-8 pl-9 sm:grid-cols-2 sm:pl-14">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{t.problem}</div>
                          <p className="mt-2 text-[15px] leading-relaxed text-ocean/65">{s.problem}</p>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]">
                            <span className="h-2 w-2 rounded-full bg-sun" aria-hidden />
                            {t.solution}
                          </div>
                          <p className="mt-2 text-[15px] font-medium leading-relaxed">{s.solution}</p>
                          <p className="mt-3 text-sm text-muted">{s.note}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
