"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { markIntroDone } from "@/lib/intro";
import { useSound } from "./sound-provider";

const STEP = [420, 210, 200, 200, 200, 210, 280, 760];

export function Intro({ words, skipLabel, soundLabel }: { words: string[]; skipLabel: string; soundLabel: string }) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<"words" | "lift" | "gone">("words");
  const finished = useRef(false);
  const { enable, on, hit } = useSound();

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro === "skip") {
      const id = window.setTimeout(() => {
        setPhase("gone");
        markIntroDone();
      }, 0);
      return () => window.clearTimeout(id);
    }
    html.style.overflow = "hidden";

    let idx = 0;
    let t: number;
    const tick = () => {
      if (finished.current) return;
      if (idx < words.length - 1) {
        idx++;
        setI(idx);
        t = window.setTimeout(tick, STEP[idx] ?? 220);
      } else {
        finish();
      }
    };
    t = window.setTimeout(tick, STEP[0]);

    const skip = (e: Event) => {
      if ((e.target as HTMLElement)?.closest?.("[data-intro-keep]")) return;
      finish();
    };
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);

    function finish() {
      if (finished.current) return;
      finished.current = true;
      window.clearTimeout(t);
      setI(words.length - 1);
      setPhase("lift");
      try {
        localStorage.setItem("rs-intro", "1");
      } catch {}
    }

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [words.length]);

  useEffect(() => {
    if (phase !== "lift") return;
    hit();
    // o hero começa a se montar enquanto a cortina ainda está subindo
    const a = window.setTimeout(() => markIntroDone(), 380);
    const b = window.setTimeout(() => {
      document.documentElement.style.overflow = "";
      setPhase("gone");
    }, 1150);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [phase, hit]);

  if (phase === "gone") return null;

  const progress = (i + 1) / words.length;

  return (
    <motion.div
      id="intro"
      aria-hidden
      className="fixed inset-0 z-[100] flex flex-col bg-ocean text-sand"
      initial={false}
      animate={phase === "lift" ? { clipPath: "inset(0% 0% 100% 0%)" } : { clipPath: "inset(0% 0% 0% 0%)" }}
      transition={{ duration: 1.05, ease: [0.83, 0, 0.17, 1] }}
    >
      {/* luz do sol nascendo atrás da palavra */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-[62%] h-[60vmin] w-[60vmin] -translate-x-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, rgb(242 183 5 / 0.32), rgb(242 183 5 / 0) 65%)" }}
        initial={{ y: "30%", opacity: 0 }}
        animate={{ y: phase === "lift" ? "-40%" : "-10%", opacity: 1 }}
        transition={{ duration: 2.6, ease: [0.22, 1, 0.36, 1] }}
      />

      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={i}
            className="font-display block text-[clamp(3.5rem,13vw,12rem)] font-semibold leading-none tracking-[-0.04em]"
            initial={{ y: "70%", opacity: 0, filter: "blur(12px)" }}
            animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
            exit={{ y: "-60%", opacity: 0, filter: "blur(10px)" }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            {words[i]}
            <span className="text-sun">.</span>
          </motion.span>
        </AnimatePresence>
      </div>

      <div className="relative flex items-end justify-between gap-6 px-6 pb-6 text-[11px] uppercase tracking-[0.2em] text-sand/60 sm:px-10 sm:pb-8">
        <span>{skipLabel}</span>
        <span className="hidden font-mono sm:block">{String(Math.round(progress * 100)).padStart(3, "0")}</span>
        <button
          type="button"
          data-intro-keep
          onClick={enable}
          className={`flex items-center gap-2 rounded-full border border-sand/25 px-4 py-2 tracking-[0.16em] transition-colors hover:border-sun hover:text-sun ${on ? "border-sun text-sun" : ""}`}
        >
          <span aria-hidden>♪</span> {soundLabel}
        </button>
      </div>

      {/* linha de progresso */}
      <motion.div
        className="absolute bottom-0 left-0 h-[2px] origin-left bg-sun"
        style={{ width: "100%" }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: progress }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.div>
  );
}
