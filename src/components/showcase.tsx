"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { preload } from "react-dom";
import { getImageProps } from "next/image";
import { motion } from "motion/react";
import { whatsappLink } from "@/lib/site";
import { useMedia } from "@/lib/use-media";
import type { Shot } from "@/lib/reel";
import { ReelStage } from "./reel-stage";
import { ChatIcon } from "./chat-icon";

export type ShowcaseProject = {
  slug: string;
  title: string;
  sector: string;
  country: string;
  city: string;
  year: number;
  summary: string;
  theme: { bg: string; fg: string; accent: string };
  reel: Shot[];
  href: string;
  flag: string;
  /** Só notas 100 medidas (ex.: "Desempenho 100"). Nada de número quebrado nem detalhe de ficha técnica. */
  seals: string[];
  /** Tecnologias reais do projeto (Next.js, Astro, FastAPI…). */
  stack: string[];
  /** Site de cliente: mostra o padrão que todo site segue (Core Web Vitals, WCAG, SEO local, buscas com IA). */
  practices: boolean;
};

type T = {
  view: string;
  want: string;
  wantSystem: string;
  pause: string;
  play: string;
  quality: string;
  practices: string[];
  prev: string;
  next: string;
};

/** No máximo 3 por categoria na vitrine: o resto está em "Todos os projetos". */
const MAX_PER_SECTOR = 3;

export function Showcase({
  projects,
  sectors,
  sectorLabels,
  sectorColors,
  t,
  wantTemplate,
}: {
  projects: ShowcaseProject[];
  sectors: string[];
  sectorLabels: Record<string, string>;
  sectorColors: Record<string, string>;
  t: T;
  wantTemplate: string;
}) {
  // Lista plana na ordem das categorias: é a ordem do "vídeo".
  const list = useMemo(() => sectors.flatMap((s) => projects.filter((p) => p.sector === s).slice(0, MAX_PER_SECTOR)), [projects, sectors]);
  const counts = useMemo(() => Object.fromEntries(sectors.map((s) => [s, list.filter((p) => p.sector === s).length])), [list, sectors]);

  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const root = useRef<HTMLDivElement>(null);
  // Mouse ou foco nos botões do projeto: o vídeo segue, mas não troca de projeto debaixo do clique.
  const hold = useRef(false);

  // Pausa só por botão, teclado, fora da tela ou aba escondida. Passar o mouse não pausa nem mexe no vídeo.
  const paused = userPaused || keyboardFocus || !visible || pageHidden || reduced;
  const current = list[index];
  const upcoming = list[(index + 1) % list.length];

  useEffect(() => {
    const onVis = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
    };
  }, []);

  const go = useCallback((i: number) => setIndex(((i % list.length) + list.length) % list.length), [list.length]);
  const onEnd = useCallback(() => setIndex((i) => (i + 1) % list.length), [list.length]);
  const goSector = (s: string) => go(list.findIndex((p) => p.sector === s));

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = sectors[(i + (e.key === "ArrowRight" ? 1 : -1) + sectors.length) % sectors.length];
    goSector(next);
    (document.getElementById(`tab-${next}`) as HTMLButtonElement | null)?.focus();
  };

  // A primeira tela do próximo projeto já vem baixando enquanto este passa.
  const nextShot = upcoming?.reel[0];
  for (const [src, w, r, sizes] of [
    [nextShot?.d, 1440, nextShot?.dr, "(max-width: 1024px) 90vw, 820px"],
    [nextShot?.m, 780, nextShot?.mr, "300px"],
  ] as const) {
    if (!src || !r) continue;
    const img = getImageProps({ src, alt: "", width: w, height: Math.round(w * r), sizes }).props;
    if (img.srcSet) preload(img.src, { as: "image", imageSrcSet: img.srcSet, imageSizes: sizes, fetchPriority: "low" });
  }

  if (!current) return null;
  const isSystem = current.sector === "sistemas-ia" || current.sector === "apps";

  return (
    <div
      ref={root}
      onFocus={(e) => (e.target as HTMLElement).matches(":focus-visible") && setKeyboardFocus(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setKeyboardFocus(false)}
    >
      {/* categorias */}
      <div className="-mx-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div role="tablist" aria-label="Categorias" className="flex w-max gap-2">
          {sectors.map((s, i) => {
            const active = s === current.sector;
            return (
              <button
                key={s}
                id={`tab-${s}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls="vitrine-painel"
                tabIndex={active ? 0 : -1}
                onClick={() => goSector(s)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-[13px] font-semibold transition-colors duration-300 ${
                  active ? "border-ocean bg-ocean text-sand" : "border-line bg-sand text-ocean/70 hover:border-ocean/40 hover:text-ocean"
                }`}
              >
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: sectorColors[s], boxShadow: active ? `0 0 0 3px color-mix(in oklab, ${sectorColors[s]} 35%, transparent)` : undefined }} />
                {sectorLabels[s] ?? s}
                <span className={active ? "text-sand/55" : "text-ocean/35"}>{counts[s]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div id="vitrine-painel" role="tabpanel" aria-labelledby={`tab-${current.sector}`} className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-14">
        <div role="img" aria-label={`${current.title}: ${current.summary}`}>
          <ReelStage
            key={current.slug}
            project={{
              slug: current.slug,
              title: current.title,
              summary: current.summary,
              theme: current.theme,
              reel: current.reel,
              kicker: `${sectorLabels[current.sector]} · ${current.city}`,
              dot: sectorColors[current.sector],
            }}
            nextBg={upcoming?.theme.bg ?? current.theme.bg}
            paused={paused}
            holdRef={hold}
            onEnd={onEnd}
            reduced={reduced}
            urlLabel={`renansouzadev.com.br/${current.slug}`}
          />
        </div>

        {/* legenda: troca junto com o vídeo, sem esperar animação de saída (o link é sempre o do projeto na tela) */}
        <div className="flex flex-col lg:h-[31rem]">
          <div
            className="lg:flex-1"
            aria-live="polite"
            onPointerEnter={() => (hold.current = true)}
            onPointerLeave={() => (hold.current = false)}
            onFocus={() => (hold.current = true)}
            onBlur={() => (hold.current = false)}
          >
            <motion.div key={current.slug} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
                <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: sectorColors[current.sector] }} />
                <span>{sectorLabels[current.sector]}</span>
                <span aria-hidden>·</span>
                <span>
                  {current.flag} {current.city}
                </span>
                <span aria-hidden>·</span>
                <span>{current.year}</span>
              </div>
              <h3 className="font-display mt-3 line-clamp-2 text-[clamp(2rem,3.4vw,3rem)] font-bold leading-none tracking-[-0.035em]">{current.title}</h3>
              <p className="mt-4 line-clamp-3 max-w-md text-base leading-relaxed text-muted">{current.summary}</p>

              {/* o "suor técnico": notas 100, a tecnologia real e, nos sites de cliente, o padrão de engenharia */}
              <div className="mt-6 max-w-md">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{t.quality}</p>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {current.seals.map((s) => (
                    <li key={s} className="inline-flex items-center gap-1.5 rounded-full bg-ocean px-3 py-1.5 text-[12px] font-semibold text-sand">
                      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sun" />
                      {s}
                    </li>
                  ))}
                  {current.stack.map((s) => (
                    <li key={s} className="rounded-full bg-ocean/[0.06] px-3 py-1.5 font-mono text-[11.5px] font-medium text-ocean/85">
                      {s}
                    </li>
                  ))}
                  {current.practices &&
                    t.practices.map((s) => (
                      <li key={s} className="inline-flex items-center gap-1.5 rounded-full border border-ocean/15 bg-white/50 px-3 py-1.5 text-[12px] font-semibold text-ocean/85">
                        <svg viewBox="0 0 12 12" className="h-3 w-3 text-[#30A46C]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                          <path d="M2.5 6.2 5 8.5l4.5-5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {s}
                      </li>
                    ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={current.href}
                  transitionTypes={["nav-forward"]}
                  className="inline-flex items-center gap-2 rounded-2xl bg-ocean px-5 py-3 text-sm font-semibold text-sand transition-transform hover:-translate-y-0.5"
                >
                  {t.view} <span aria-hidden>→</span>
                </Link>
                <a
                  href={whatsappLink(wantTemplate.replace("{project}", current.title))}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 rounded-2xl border border-ocean/20 px-5 py-3 text-sm font-semibold transition-colors hover:border-sun hover:bg-sun"
                >
                  <ChatIcon /> {isSystem ? t.wantSystem : t.want}
                </a>
              </div>
            </motion.div>
          </div>

          {/* controles presos no fim do bloco: mesma altura em qualquer projeto */}
          <div className="mt-8 flex shrink-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setUserPaused((v) => !v)}
              aria-pressed={userPaused}
              className="grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:border-ocean"
              aria-label={userPaused ? t.play : t.pause}
              title={userPaused ? t.play : t.pause}
            >
              {userPaused || reduced ? (
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                  <path d="M4 2.5v11l9-5.5z" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                  <path d="M4 2h3v12H4zM9 2h3v12H9z" />
                </svg>
              )}
            </button>
            <button type="button" onClick={() => go(index - 1)} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ocean" aria-label={t.prev} title={t.prev}>
              ←
            </button>
            <button type="button" onClick={() => go(index + 1)} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ocean" aria-label={t.next} title={t.next}>
              →
            </button>
            <span className="font-mono text-xs text-muted">
              {String(index + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
