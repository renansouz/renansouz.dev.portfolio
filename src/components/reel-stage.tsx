"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { motion, useAnimationFrame, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { buildTimeline, easeInOut, OPEN_END, OPEN_HOLD, type Shot, type ShotTiming } from "@/lib/reel";
import { Screen } from "./screen";

type Theme = { bg: string; fg: string; accent: string };

export type ReelProject = {
  slug: string;
  title: string;
  summary: string;
  theme: Theme;
  reel: Shot[];
  /** Linha pequena da abertura, ex.: "Restaurantes e bares · Rio de Janeiro". */
  kicker: string;
  /** Cor da bolinha da categoria. */
  dot?: string;
};

/** Se a primeira tela não carregar até aqui, o vídeo segue mesmo assim. */
const MAX_WAIT = 4000;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 4);

/**
 * O "vídeo" de um projeto: abertura com o nome, depois as telas principais uma a uma
 * (as compridas descem em velocidade constante), e no fim a cor do próximo projeto cobre a moldura.
 *
 * Cada projeto monta um ReelStage novo (key = slug), com relógio próprio começando em 0.
 * O mouse não mexe em nada aqui: só o relógio anda.
 */
export function ReelStage({
  project,
  nextBg,
  paused,
  holdRef,
  onEnd,
  loop,
  reduced,
  desktopSizes = "(max-width: 1024px) 90vw, 820px",
  phoneSizes = "300px",
  urlLabel,
  layout = "showcase",
  children,
}: {
  project: ReelProject;
  /** Fundo do próximo projeto: é a cor que sobe no fim. */
  nextBg: string;
  paused: boolean;
  /** Enquanto true (mouse nos botões), o projeto não troca: o vídeo para no fim e espera. */
  holdRef?: RefObject<boolean>;
  onEnd?: () => void;
  /** Página do projeto: volta para a abertura e repete. */
  loop?: boolean;
  reduced: boolean;
  desktopSizes?: string;
  phoneSizes?: string;
  urlLabel?: string;
  layout?: "showcase" | "page";
  /** Algo por cima da moldura do navegador (ex.: botão "Abrir o site"). */
  children?: React.ReactNode;
}) {
  const tl = useMemo(() => buildTimeline(project.reel), [project.reel]);
  // Com "reduzir movimento": sem abertura, primeira tela parada.
  const clock = useMotionValue(reduced ? OPEN_END : 0);
  const progress = useTransform(clock, [0, tl.total], [0, 1]);

  const need = (project.reel[0]?.d ? 1 : 0) + (project.reel[0]?.m ? 1 : 0);
  const [loaded, setLoaded] = useState(0);
  const state = useRef({ paused, ready: need === 0, waited: 0, ended: false, onEnd });
  useEffect(() => {
    state.current.paused = paused;
    state.current.ready = loaded >= need;
    state.current.onEnd = onEnd;
  }, [paused, loaded, need, onEnd]);

  useAnimationFrame((_, delta) => {
    const s = state.current;
    if (s.paused || s.ended) return;
    // aba voltando do segundo plano: nada de pulo
    const dt = Math.min(delta, 64);
    let t = clock.get() + dt;
    // A abertura espera a primeira tela carregar (é o "carregando"), até MAX_WAIT.
    if (!s.ready && s.waited < MAX_WAIT && t > OPEN_HOLD - 1) {
      s.waited += dt;
      t = OPEN_HOLD - 1;
    }
    // Mouse em "Ver projeto": não troca de projeto debaixo do clique.
    if (holdRef?.current && t > tl.outroStart) t = tl.outroStart;
    if (t >= tl.total) {
      if (loop) t = 0;
      else {
        clock.set(tl.total);
        s.ended = true;
        s.onEnd?.();
        return;
      }
    }
    clock.set(t);
  });

  const onLoad = () => setLoaded((n) => n + 1);
  const first = project.reel[0];

  const browser = (
    <div className="relative overflow-hidden rounded-[18px] border border-ocean/15 bg-white shadow-[0_40px_80px_-40px_rgba(14,42,58,.55)]">
      <div className="flex h-9 items-center gap-1.5 border-b border-ocean/10 bg-sand-2/70 px-3.5">
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
        ))}
        {urlLabel && <span className="ml-3 flex-1 truncate rounded-md bg-sand px-3 py-1 text-[11px] text-ocean/60">{urlLabel}</span>}
      </div>
      <div className="relative aspect-[16/10] overflow-hidden [container-type:size]" style={{ background: project.theme.bg }}>
        {project.reel.map((shot, i) => (
          <ShotLayer
            key={i}
            i={i}
            last={i === project.reel.length - 1}
            src={shot.d}
            ratio={shot.dr}
            pan={tl.shots[i].dPan}
            timing={tl.shots[i]}
            clock={clock}
            project={project}
            sizes={desktopSizes}
            onLoad={i === 0 ? onLoad : undefined}
          />
        ))}
        <Opening clock={clock} project={project} image={first?.d} imageRatio={first?.dr ?? 0.625} sizes={desktopSizes} />
        <Outro clock={clock} from={tl.outroStart} to={tl.total} color={nextBg} />
        {children}
        <motion.span aria-hidden className="absolute inset-x-0 bottom-0 z-[70] h-[3px] origin-left" style={{ scaleX: progress, background: project.theme.accent }} />
      </div>
    </div>
  );

  const phone = (
    <div className="rounded-[2.2rem] bg-ocean p-[7px] shadow-[0_30px_60px_-24px_rgba(14,42,58,.7)] md:rounded-[1.6rem] md:p-[5px]">
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.85rem] [container-type:size] md:rounded-[1.3rem]" style={{ background: project.theme.bg }}>
        <span className="absolute left-1/2 top-1.5 z-[80] h-[14px] w-[32%] -translate-x-1/2 rounded-full bg-ocean" />
        {project.reel.map((shot, i) => (
          <ShotLayer
            key={i}
            i={i}
            last={i === project.reel.length - 1}
            mobile
            src={shot.m}
            ratio={shot.mr}
            pan={tl.shots[i].mPan}
            timing={tl.shots[i]}
            clock={clock}
            project={project}
            sizes={phoneSizes}
            onLoad={i === 0 ? onLoad : undefined}
          />
        ))}
        <Opening clock={clock} project={project} mobile />
        <Outro clock={clock} from={tl.outroStart + 90} to={tl.total} color={nextBg} />
      </div>
    </div>
  );

  if (layout === "page") {
    return (
      <div className="relative grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,220px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,260px)]">
        <div>{browser}</div>
        {first?.m && <div className="mx-auto w-[min(70vw,260px)] md:w-full">{phone}</div>}
      </div>
    );
  }

  return (
    <div className="relative pb-[8%] pr-[9%]">
      <div className="hidden md:block">{browser}</div>
      <div className="relative mx-auto w-[min(72vw,300px)] md:absolute md:bottom-0 md:right-0 md:mx-0 md:w-[26%]">{phone}</div>
    </div>
  );
}

/** Uma tela do vídeo: sobe por cima da anterior, desce se for comprida, escurece quando a próxima chega. */
function ShotLayer({
  i,
  last,
  mobile,
  src,
  ratio,
  pan,
  timing,
  clock,
  project,
  sizes,
  onLoad,
}: {
  i: number;
  last: boolean;
  mobile?: boolean;
  src?: string;
  ratio: number;
  pan: number;
  timing: ShotTiming;
  clock: MotionValue<number>;
  project: ReelProject;
  sizes: string;
  onLoad?: () => void;
}) {
  const out = timing.end + 750;
  const y = useTransform(clock, i === 0 ? [-2, -1, timing.end, out] : [timing.enter, timing.start, timing.end, out], [i === 0 ? "0%" : "100%", "0%", "0%", last ? "0%" : "-22%"], {
    ease: [easeInOut, (x) => x, easeInOut],
  });
  const shade = useTransform(clock, [timing.end, out], [0, last ? 0 : 0.45]);
  const panY = useTransform(clock, [timing.panStart, timing.panEnd], ["0%", `-${pan.toFixed(3)}%`], { ease: easeInOut });
  // Tela parada ganha um zoom bem lento, para não parecer congelada.
  const scale = useTransform(clock, [timing.start, out], [1, timing.flat ? 1.04 : 1]);

  return (
    <motion.div aria-hidden className="absolute inset-0 overflow-hidden" style={{ y, zIndex: i + 1, background: project.theme.bg }}>
      <motion.div className="origin-top will-change-transform" style={{ y: pan ? panY : undefined, scale: timing.flat ? scale : undefined }}>
        {src ? (
          <ShotImage src={src} ratio={ratio} mobile={mobile} sizes={sizes} onLoad={onLoad} />
        ) : (
          <Screen src={undefined} mobile={mobile} title={project.title} summary={project.summary} theme={project.theme} sizes={sizes} />
        )}
      </motion.div>
      <motion.div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: shade }} />
    </motion.div>
  );
}

function ShotImage({ src, ratio, mobile, sizes, onLoad }: { src: string; ratio: number; mobile?: boolean; sizes: string; onLoad?: () => void }) {
  const [ok, setOk] = useState(false);
  const done = useRef(false);
  const fire = () => {
    if (done.current) return;
    done.current = true;
    setOk(true);
    onLoad?.();
  };
  const w = mobile ? 780 : 1440;
  return (
    <Image
      src={src}
      alt=""
      width={w}
      height={Math.round(w * ratio)}
      sizes={sizes}
      loading="eager"
      draggable={false}
      className={`block h-auto w-full select-none transition-opacity duration-500 ${ok ? "opacity-100" : "opacity-0"}`}
      onLoad={fire}
      onError={fire}
      // carregou antes do React hidratar: o onLoad não dispara
      ref={(el) => {
        if (el?.complete && el.naturalWidth > 0) queueMicrotask(fire);
      }}
    />
  );
}

/** Abertura: a primeira tela ao fundo com zoom lento, o nome sobe, a barra enche e a cortina sobe. */
function Opening({
  clock,
  project,
  mobile,
  image,
  imageRatio = 0.625,
  sizes = "100vw",
}: {
  clock: MotionValue<number>;
  project: ReelProject;
  mobile?: boolean;
  image?: string;
  imageRatio?: number;
  sizes?: string;
}) {
  const lag = mobile ? 90 : 0;
  const clip = useTransform(clock, [OPEN_HOLD + lag, OPEN_END + lag], ["inset(0% 0% 0% 0%)", "inset(0% 0% 100% 0%)"], { ease: easeInOut });
  const titleY = useTransform(clock, [60, 820], ["110%", "0%"], { ease: easeOut });
  const fade = useTransform(clock, [120, 600], [0, 1]);
  const bar = useTransform(clock, [0, OPEN_HOLD], [0, 1]);
  const zoom = useTransform(clock, [0, OPEN_END], [1.16, 1.03]);
  const { bg, fg, accent } = project.theme;

  return (
    <motion.div aria-hidden className="absolute inset-0 z-[50] overflow-hidden" style={{ clipPath: clip, background: bg, color: fg }}>
      {image && (
        <motion.div className="absolute inset-0 origin-top opacity-40" style={{ scale: zoom }}>
          <Image src={image} alt="" width={1440} height={Math.round(1440 * imageRatio)} sizes={sizes} loading="eager" className="block h-auto w-full blur-[5px]" />
        </motion.div>
      )}
      <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${bg} 18%, color-mix(in oklab, ${bg} 55%, transparent) 60%, color-mix(in oklab, ${bg} 25%, transparent))` }} />
      <div className={`absolute inset-x-0 bottom-0 ${mobile ? "p-[9%] pb-[16%]" : "p-[6%]"}`}>
        <motion.p style={{ opacity: fade }} className={`flex items-center gap-2 font-semibold uppercase tracking-[0.18em] opacity-80 ${mobile ? "text-[clamp(7px,4.2cqw,10px)]" : "text-[clamp(9px,1.35cqw,13px)]"}`}>
          {project.dot && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: project.dot }} />}
          <span className="truncate">{mobile ? project.kicker.split(" · ")[0] : project.kicker}</span>
        </motion.p>
        <div className="mt-[3%] overflow-hidden pb-[0.06em]">
          <motion.p
            style={{ y: titleY }}
            className={`font-display font-extrabold leading-[0.9] tracking-[-0.05em] ${mobile ? "text-[clamp(20px,13cqw,44px)]" : "text-[clamp(28px,8.5cqw,104px)]"}`}
          >
            {project.title}
          </motion.p>
        </div>
        <div className="mt-[5%] h-[2px] overflow-hidden rounded-full" style={{ background: `color-mix(in oklab, ${fg} 18%, transparent)` }}>
          <motion.div className="h-full origin-left rounded-full" style={{ scaleX: bar, background: accent }} />
        </div>
      </div>
    </motion.div>
  );
}

/** Fechamento: a cor do próximo projeto sobe de baixo e cobre a moldura. A abertura seguinte começa nessa cor. */
function Outro({ clock, from, to, color }: { clock: MotionValue<number>; from: number; to: number; color: string }) {
  const clip = useTransform(clock, [from, to], ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"], { ease: easeInOut });
  return <motion.div aria-hidden className="absolute inset-0 z-[60]" style={{ clipPath: clip, background: color }} />;
}
