"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform, animate as animateValue } from "motion/react";
import { whatsappLink } from "@/lib/site";
import { useMedia } from "@/lib/use-media";
import { Screen } from "./screen";
import { ChatIcon } from "./chat-icon";
import { SoonBadge } from "./soon-badge";

export type ShowcaseProject = {
  slug: string;
  title: string;
  sector: string;
  country: string;
  city: string;
  year: number;
  status: string;
  soon?: boolean;
  summary: string;
  theme: { bg: string; fg: string; accent: string };
  media: { desktop?: string; mobile?: string; loop?: string; poster?: string };
  href: string;
  flag: string;
  stack?: string[];
  credit?: string;
  ods?: number[];
};

type T = { view: string; want: string; wantSystem: string; pause: string; play: string; odsShort: string; status: Record<string, string> };

const DURATION = 9000; // ms por projeto
const MAX_PER_SECTOR = 4;
const EASE = [0.22, 1, 0.36, 1] as const;

export function Showcase({
  projects,
  sectors,
  sectorLabels,
  t,
  odsNames,
  wantTemplate,
}: {
  projects: ShowcaseProject[];
  sectors: string[];
  sectorLabels: Record<string, string>;
  t: T;
  odsNames: Record<string, string>;
  wantTemplate: string;
}) {
  // Lista plana na ordem dos setores, no máximo 3 por setor
  const list = useMemo(
    () => sectors.flatMap((s) => projects.filter((p) => p.sector === s).slice(0, MAX_PER_SECTOR)),
    [projects, sectors],
  );
  const counts = useMemo(() => Object.fromEntries(sectors.map((s) => [s, projects.filter((p) => p.sector === s).length])), [projects, sectors]);

  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const [scrub, setScrub] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const progress = useMotionValue(0);

  const paused = userPaused || hover || focus || !visible || pageHidden || reduced;
  const current = list[index];

  useEffect(() => {
    const onVis = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect();
    };
  }, []);

  // Relógio que respeita pausa
  useEffect(() => {
    if (paused || list.length < 2) return;
    const start = progress.get();
    const controls = animateValue(progress, 1, {
      duration: ((1 - start) * DURATION) / 1000,
      ease: "linear",
      onComplete: () => {
        progress.set(0);
        setIndex((i) => (i + 1) % list.length);
      },
    });
    return () => controls.stop();
  }, [paused, index, list.length, progress]);

  const go = (i: number) => {
    progress.set(0);
    setIndex((i + list.length) % list.length);
  };
  const goSector = (s: string) => go(list.findIndex((p) => p.sector === s));

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = sectors[(i + (e.key === "ArrowRight" ? 1 : -1) + sectors.length) % sectors.length];
    goSector(next);
    (document.getElementById(`tab-${next}`) as HTMLButtonElement | null)?.focus();
  };

  if (!current) return null;
  const upcoming = list[(index + 1) % list.length];
  const sectorIndex = sectors.indexOf(current.sector);
  const inSector = list.filter((p) => p.sector === current.sector);
  const posInSector = inSector.findIndex((p) => p.slug === current.slug);

  return (
    <div
      ref={root}
      // Só foco de teclado pausa; clique numa aba não pode congelar a vitrine
      onFocus={(e) => (e.target as HTMLElement).matches(":focus-visible") && setFocus(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocus(false)}
    >
      {/* abas por setor */}
      <div className="-mx-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div role="tablist" aria-label="Setores" className="flex w-max gap-2">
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
                className={`relative overflow-hidden rounded-full border px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                  active ? "border-ocean bg-ocean text-sand" : "border-line bg-sand text-ocean/70 hover:border-ocean/40 hover:text-ocean"
                }`}
              >
                <span className="relative z-10">
                  {sectorLabels[s] ?? s} <span className={active ? "text-sun" : "text-ocean/40"}>{counts[s]}</span>
                </span>
                {active && <ProgressFill progress={progress} />}
              </button>
            );
          })}
        </div>
      </div>

      <div id="vitrine-painel" role="tabpanel" aria-labelledby={`tab-${current.sector}`} className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-14">
        {/* molduras: ficam paradas, só a tela troca */}
        <div className="relative pb-[8%] pr-[9%]" onMouseEnter={() => setHover(true)} onMouseLeave={() => (setHover(false), setScrub(null))}>
          <div
            className="relative hidden overflow-hidden rounded-[18px] border border-ocean/15 bg-white shadow-[0_40px_80px_-40px_rgba(14,42,58,.55)] md:block"
            onMouseMove={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              setScrub(Math.min(1, Math.max(0, (e.clientY - b.top - 36) / (b.height - 36))));
            }}
          >
            <div className="flex h-9 items-center gap-1.5 border-b border-ocean/10 bg-sand-2/70 px-3.5">
              {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
              ))}
              <span className="ml-3 flex-1 truncate rounded-md bg-sand px-3 py-1 text-[11px] text-ocean/60">
                renansouzadev.com.br/{current.slug}
              </span>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden [container-type:size]">
              {/* o próximo já fica carregado por baixo, para a troca nunca mostrar tela vazia */}
              {upcoming && upcoming.slug !== current.slug && (
                <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0">
                  <Screen src={upcoming.media.desktop} title={upcoming.title} summary={upcoming.summary} theme={upcoming.theme} sizes="(max-width: 1024px) 90vw, 820px" eager />
                </div>
              )}
              <AnimatePresence initial={false} mode="sync">
                <motion.div
                  key={current.slug}
                  className="absolute inset-0"
                  style={{ background: current.theme.bg }}
                  initial={{ x: "100%" }}
                  animate={{ x: "0%" }}
                  exit={{ x: "-35%", opacity: 0 }}
                  transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
                >
                  <ScrollingScreen paused={paused} reduced={reduced} scrub={scrub}>
                    <Screen src={current.media.desktop} title={current.title} summary={current.summary} theme={current.theme} sizes="(max-width: 1024px) 90vw, 820px" eager />
                  </ScrollingScreen>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* celular */}
          <div className="relative mx-auto w-[min(72vw,300px)] md:absolute md:bottom-0 md:right-0 md:mx-0 md:w-[26%]">
            <div className="rounded-[2.2rem] bg-ocean p-[7px] shadow-[0_30px_60px_-24px_rgba(14,42,58,.7)] md:rounded-[1.6rem] md:p-[5px]">
              <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.85rem] bg-white [container-type:size] md:rounded-[1.3rem]">
                <span className="absolute left-1/2 top-1.5 z-10 h-[14px] w-[32%] -translate-x-1/2 rounded-full bg-ocean" />
                {upcoming && upcoming.slug !== current.slug && (
                  <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0">
                    <Screen mobile src={upcoming.media.loop ? (upcoming.media.poster ?? upcoming.media.mobile) : upcoming.media.mobile} title={upcoming.title} summary={upcoming.summary} theme={upcoming.theme} sizes="300px" eager />
                  </div>
                )}
                <AnimatePresence initial={false} mode="sync">
                  <motion.div
                    key={current.slug}
                    className="absolute inset-0"
                    style={{ background: current.theme.bg }}
                    initial={{ x: "100%" }}
                    animate={{ x: "0%" }}
                    exit={{ x: "-35%", opacity: 0 }}
                    transition={{ duration: 0.85, delay: 0.1, ease: [0.65, 0, 0.35, 1] }}
                  >
                    {current.media.loop && !reduced ? (
                      <PhoneVideo src={current.media.loop} poster={current.media.poster ?? current.media.mobile} paused={paused} />
                    ) : (
                      <ScrollingScreen paused={paused} reduced={reduced} scrub={null} slow>
                        <Screen mobile src={current.media.mobile} title={current.title} summary={current.summary} theme={current.theme} sizes="300px" eager />
                      </ScrollingScreen>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* legenda */}
        <div aria-live="polite" className="flex flex-col lg:h-[31rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.slug}
              className="lg:flex-1"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
                <span>{sectorLabels[current.sector]}</span>
                <span aria-hidden>·</span>
                <span>
                  {current.flag} {current.city}
                </span>
                <span aria-hidden>·</span>
                <span>{current.year}</span>
                {current.soon && <SoonBadge label={t.status["em-breve"]} className="ml-1" />}
              </div>
              <h3 className="font-display mt-3 line-clamp-2 text-[clamp(2rem,3.4vw,3rem)] font-bold leading-none tracking-[-0.035em]">{current.title}</h3>
              {current.credit && <p className="mt-3 truncate text-[13px] text-muted">{current.credit}</p>}
              <p className="mt-4 line-clamp-3 max-w-md text-base leading-relaxed text-muted">{current.summary}</p>
              {!!current.stack?.length && (
                <ul className="mt-5 flex max-w-md flex-wrap gap-1.5 overflow-hidden lg:h-[26px]" aria-label="Stack">
                  {current.stack.slice(0, 5).map((s) => (
                    <li key={s} className="rounded-md bg-ocean/[0.06] px-2 py-1 font-mono text-[11px] text-ocean/80">{s}</li>
                  ))}
                </ul>
              )}
              {!!current.ods?.length && (
                <ul className="mt-2 flex max-w-md flex-wrap gap-1.5 overflow-hidden lg:h-[26px]" aria-label="ODS">
                  {current.ods.map((n) => (
                    <li key={n} title={odsNames[String(n)]} className="rounded-md border border-sun/60 bg-sun/15 px-2 py-1 text-[11px] font-semibold text-ocean">
                      {t.odsShort} {n}
                    </li>
                  ))}
                </ul>
              )}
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
                  <ChatIcon /> {current.sector === "sistemas-ia" || current.sector === "apps" ? t.wantSystem : t.want}
                </a>
              </div>
            </motion.div>
          </AnimatePresence>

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
            <button type="button" onClick={() => go(index - 1)} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ocean" aria-label="←">
              ←
            </button>
            <button type="button" onClick={() => go(index + 1)} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-ocean" aria-label="→">
              →
            </button>
            <span className="font-mono text-xs text-muted">
              {String(sectorIndex + 1).padStart(2, "0")}/{String(sectors.length).padStart(2, "0")}
              {inSector.length > 1 && ` · ${posInSector + 1}/${inSector.length}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Gravação real do app no celular: sem som, em loop, pausa junto com a vitrine. */
function PhoneVideo({ src, poster, paused }: { src: string; poster?: string; paused: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (paused) v.pause();
    else v.play().catch(() => {});
  }, [paused]);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" className="h-full w-full object-cover object-top" />;
}

function ProgressFill({ progress }: { progress: ReturnType<typeof useMotionValue<number>> }) {
  const scaleX = useTransform(progress, (v) => v);
  return <motion.span aria-hidden className="absolute inset-y-0 left-0 w-full origin-left bg-white/14" style={{ scaleX }} />;
}

/** A página desce devagar dentro da moldura. Com o mouse em cima, o cursor controla a rolagem. */
export function ScrollingScreen({
  children,
  paused,
  reduced,
  scrub,
  slow,
}: {
  children: React.ReactNode;
  paused: boolean;
  reduced: boolean;
  scrub: number | null;
  slow?: boolean;
}) {
  const style: React.CSSProperties =
    scrub !== null
      ? { transform: `translateY(calc((-100% + 100cqh) * ${scrub}))`, transition: "transform 600ms cubic-bezier(.22,1,.36,1)" }
      : reduced
        ? {}
        : {
            animation: `${slow ? "screen-scroll-m" : "screen-scroll"} 7s cubic-bezier(.45,0,.3,1) 1.2s infinite alternate`,
            animationPlayState: paused && scrub === null ? "paused" : "running",
          };
  return (
    <div className="will-change-transform" style={style}>
      {children}
      {/* desce no máximo ~2 telas: dá para ler, sem susto */}
      <style>{`@keyframes screen-scroll{0%,10%{transform:translateY(0)}90%,100%{transform:translateY(max(calc(-100% + 100cqh),-170cqh))}}@keyframes screen-scroll-m{0%,10%{transform:translateY(0)}90%,100%{transform:translateY(max(calc(-100% + 100cqh),-200cqh))}}`}</style>
    </div>
  );
}
