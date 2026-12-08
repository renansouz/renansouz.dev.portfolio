"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { SoundEngine } from "@/lib/sound-engine";
import { FileTrack } from "@/lib/file-track";
import { site } from "@/lib/site";

type SoundCtx = { on: boolean; toggle: () => void; enable: () => void; hit: () => void };
const Ctx = createContext<SoundCtx | null>(null);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const engine = useRef<SoundEngine | FileTrack | null>(null);
  const [on, setOn] = useState(false);

  // Com um arquivo em site.introTrack, toca ele; sem arquivo, usa a trilha gerada no navegador.
  const get = () => (engine.current ??= site.introTrack ? new FileTrack(site.introTrack) : new SoundEngine());

  const enable = useCallback(() => {
    get().start();
    setOn(true);
  }, []);

  const toggle = useCallback(() => {
    const e = get();
    if (e.running) {
      e.stop();
      setOn(false);
    } else {
      e.start();
      setOn(true);
    }
  }, []);

  const hit = useCallback(() => engine.current?.hit(), []);

  // Pausa quando a aba fica escondida
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && engine.current?.running) {
        engine.current.stop();
        setOn(false);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const value = useMemo(() => ({ on, toggle, enable, hit }), [on, toggle, enable, hit]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSound() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSound fora do SoundProvider");
  return v;
}

/** Botão de som com as barrinhas de equalizador. */
export function SoundToggle({ labelOn, labelOff, className = "" }: { labelOn: string; labelOff: string; className?: string }) {
  const { on, toggle } = useSound();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? labelOff : labelOn}
      title={on ? labelOff : labelOn}
      className={`group grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-ocean/8 ${className}`}
    >
      <span className="flex h-3.5 items-end gap-[3px]" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="w-[2px] rounded-full bg-current"
            style={{
              height: on ? undefined : `${[5, 9, 6, 11][i]}px`,
              animation: on ? `eq 0.9s ${i * 0.13}s ease-in-out infinite alternate` : "none",
            }}
          />
        ))}
      </span>
      <style>{`@keyframes eq{0%{height:3px}100%{height:14px}}`}</style>
    </button>
  );
}
