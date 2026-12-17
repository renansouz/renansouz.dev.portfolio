"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useMedia } from "@/lib/use-media";
import type { LiquidReveal } from "@/lib/liquid-reveal";

const PHOTO = "/renan/foto-alinhada.webp";

/**
 * Ilustração por cima, foto real por baixo.
 * Com o mouse, tinta líquida (WebGL) segue o cursor, estica com a velocidade e revela
 * a foto; parou ou saiu, ela se desfaz. Carrega sob demanda (folga do navegador ou
 * primeiro hover). Com "reduzir movimento" ou sem WebGL, a foto inteira aparece com fade.
 * No celular fica só a ilustração (piscando e respirando), sem foto.
 * foto-alinhada.webp é a foto-pescoco.webp ajustada para casar com a ilustração
 * (óculos, olhos e boca no mesmo lugar). Mesmo tamanho: 900x1125.
 */
export function Portrait({
  play,
  revealLabel,
  className = "",
}: {
  play: boolean;
  revealLabel: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const touch = useMedia("(hover: none)");
  const [hinted, setHinted] = useState(false);
  const [blink, setBlink] = useState(false);
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liquidRef = useRef<LiquidReveal | null>(null);

  const [failed, setFailed] = useState(false);
  const loadRef = useRef<() => void>(() => {});

  // Efeito líquido: só com mouse e sem reduced-motion. Carrega na folga do navegador
  // ou no primeiro hover, o que vier antes.
  useEffect(() => {
    if (!play || touch || reduce) return;
    let alive = true;
    let started = false;
    const load = async () => {
      if (started) return;
      started = true;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { createLiquidReveal } = await import("@/lib/liquid-reveal");
      const fx = await createLiquidReveal(canvas, PHOTO).catch(() => null);
      if (!alive) return fx?.destroy();
      if (!fx) return setFailed(true);
      liquidRef.current = fx;
      if (ref.current?.matches(":hover")) fx.active(true);
    };
    loadRef.current = load;
    const id = window.setTimeout(() => {
      if ("requestIdleCallback" in window) window.requestIdleCallback(() => load());
      else load();
    }, 900);
    return () => {
      alive = false;
      window.clearTimeout(id);
      loadRef.current = () => {};
      liquidRef.current?.destroy();
      liquidRef.current = null;
    };
  }, [play, touch, reduce]);

  // Pisca em intervalos irregulares, às vezes duas vezes seguidas, como gente
  useEffect(() => {
    if (!play || reduce) return;
    let t: number;
    const schedule = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 130);
        if (Math.random() < 0.25) {
          window.setTimeout(() => setBlink(true), 260);
          window.setTimeout(() => setBlink(false), 390);
        }
        schedule();
      }, 2600 + Math.random() * 3600);
    };
    t = window.setTimeout(schedule, 1400);
    return () => window.clearTimeout(t);
  }, [play, reduce]);

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const b = ref.current.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    liquidRef.current?.pointer(x, y);
  };

  return (
    <motion.div
      ref={ref}
      className={`group relative aspect-[900/1125] touch-manipulation select-none [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)] ${className}`}
      onPointerMove={move}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        setHinted(true);
        loadRef.current();
        move(e);
        liquidRef.current?.active(true);
      }}
      onPointerLeave={() => {
        liquidRef.current?.active(false);
      }}
      role="img"
      aria-label="Renan Souza"
      initial={{ clipPath: "inset(100% 0% 0% 0% round 40% 40% 0 0)", y: 40 }}
      animate={play ? { clipPath: "inset(0% 0% 0% 0% round 0% 0% 0 0)", y: 0 } : {}}
      transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
    >
      {/* respira de leve */}
      <motion.div
        className="absolute inset-0 origin-bottom"
        animate={play && !reduce ? { scaleY: [1, 1.008, 1], scaleX: [1, 1.003, 1] } : {}}
        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <Image src="/renan/ilustracao.webp" alt="" fill priority sizes="(max-width: 1024px) 80vw, 560px" className="object-contain object-bottom" />
        <Image
          src="/renan/ilustracao-piscando.webp"
          alt=""
          fill
          sizes="(max-width: 1024px) 80vw, 560px"
          className={`object-contain object-bottom ${blink ? "opacity-100" : "opacity-0"}`}
        />
        {/* dentro do mesmo "respiro" da ilustração, para as duas camadas andarem juntas */}
        {!touch && !reduce && !failed && (
          <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
        )}
        {!touch && (reduce || failed) && (
          <Image
            src={PHOTO}
            alt=""
            fill
            sizes="560px"
            className="object-contain object-bottom opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
      </motion.div>

      {!touch && (
      <motion.span
        className="pointer-events-none absolute left-1/2 top-[6%] -translate-x-1/2 whitespace-nowrap rounded-full bg-ocean/85 px-3 py-1.5 text-[11px] font-medium text-sand backdrop-blur"
        initial={{ opacity: 0, y: 8 }}
        animate={play && !hinted ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
        transition={{ delay: play && !hinted ? 1.8 : 0, duration: 0.5 }}
      >
        {revealLabel}
      </motion.span>
      )}
    </motion.div>
  );
}
