"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { useMedia } from "@/lib/use-media";
import type { LiquidReveal } from "@/lib/liquid-reveal";

/**
 * Ilustração por cima, foto real por baixo.
 * Com o mouse, bolhas líquidas (WebGL) seguem o cursor e revelam a foto; quando o
 * mouse para ou sai, a mancha se desfaz. O efeito carrega sob demanda, depois da abertura; até lá, ou sem
 * WebGL, ou com prefers-reduced-motion, vale o círculo de borda suave em CSS.
 * No celular fica só a ilustração (piscando e respirando), sem foto.
 * Troque public/renan/ilustracao.webp e photo.webp (mesmo tamanho e mesma pose).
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
  const [liquid, setLiquid] = useState(false);

  // Efeito líquido: só com mouse e sem reduced-motion, carregado quando o navegador folga
  useEffect(() => {
    if (!play || touch || reduce) return;
    let alive = true;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { createLiquidReveal } = await import("@/lib/liquid-reveal");
      const fx = await createLiquidReveal(canvas, "/renan/foto-pescoco.webp").catch(() => null);
      if (!alive) return fx?.destroy();
      if (!fx) return;
      liquidRef.current = fx;
      setLiquid(true);
    });
    return () => {
      alive = false;
      cancel(id);
      liquidRef.current?.destroy();
      liquidRef.current = null;
      setLiquid(false);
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

  const mx = useMotionValue(50);
  const my = useMotionValue(35);
  const sx = useSpring(mx, { stiffness: 220, damping: 28, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 220, damping: 28, mass: 0.5 });
  const r = useSpring(0, { stiffness: 160, damping: 22 });
  const inner = useMotionValue(0);
  const mask = useMotionTemplate`radial-gradient(circle ${r}px at ${sx}% ${sy}%, #000 ${inner}%, transparent 100%)`;

  useEffect(() => r.on("change", (v) => inner.set(v > 600 ? 96 : 62)), [r, inner]);

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const b = ref.current.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    mx.set(x * 100);
    my.set(y * 100);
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
        r.set(150);
        move(e);
        liquidRef.current?.active(true);
      }}
      onPointerLeave={() => {
        r.set(0);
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
      </motion.div>
      {!touch && !liquid && (
        <motion.div className="absolute inset-0" style={{ WebkitMaskImage: mask, maskImage: mask }}>
          <Image src="/renan/foto-pescoco.webp" alt="" fill sizes="560px" className="object-contain object-bottom" />
        </motion.div>
      )}
      {!touch && !reduce && <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />}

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
