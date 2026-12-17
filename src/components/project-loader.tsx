"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { preload } from "react-dom";
import { getImageProps } from "next/image";

type Theme = { bg: string; fg: string; accent: string };

/**
 * Abertura de projeto: print em tela cheia com zoom lento, título subindo e barra fina.
 * Dura ~1,2 s, toda a animação é CSS (globals.css, "Abertura de projeto"), então roda
 * desde a primeira pintura, antes do React hidratar.
 *
 * - Toda vez que um projeto é aberto. Some com "reduzir movimento".
 * - Clique, toque ou tecla pulam.
 * - position: fixed por cima da página: não empurra nada (CLS zero).
 */
export function ProjectLoader({
  title,
  kicker,
  theme,
  media,
  skipLabel,
}: {
  slug: string;
  title: string;
  kicker: string;
  theme: Theme;
  media: { desktop?: string; poster?: string };
  skipLabel: string;
}) {
  const [state, setState] = useState<"on" | "leaving" | "off">("on");

  // Tela larga usa o print do computador; celular em pé usa o poster (print do celular).
  const wide = media.desktop ? getImageProps({ src: media.desktop, alt: "", width: 1440, height: 900, sizes: "100vw"}).props : null;
  const tall = media.poster ? getImageProps({ src: media.poster, alt: "", width: 780, height: 1688, sizes: "100vw"}).props : null;
  if (wide?.srcSet) preload(wide.src, { as: "image", imageSrcSet: wide.srcSet, imageSizes: "100vw", fetchPriority: "high", media: tall ? "(orientation: landscape)" : undefined });
  if (tall?.srcSet) preload(tall.src, { as: "image", imageSrcSet: tall.srcSet, imageSizes: "100vw", fetchPriority: "high", media: wide ? "(orientation: portrait)" : undefined });

  // Antes de pintar: só some com "reduzir movimento". Abre toda vez que um projeto é aberto.
  // (Antes guardava "já vi" no sessionStorage dentro deste efeito; no modo estrito do React o efeito roda
  // duas vezes, a segunda já lia "visto" e a abertura nunca aparecia. E na mesma sessão só aparecia uma vez.)
  useLayoutEffect(() => {
    // De propósito antes de pintar: com setTimeout a abertura piscaria por um quadro.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setState("off");
  }, []);

  useEffect(() => {
    if (state === "off") return;
    const skip = () => setState((s) => (s === "on" ? "leaving" : s));
    // rede de segurança caso o animationend não chegue (aba em segundo plano etc.)
    const t = window.setTimeout(() => setState("off"), 1800);
    // no window e não no elemento: durante a transição de página o clique não chega até ele
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
  }, [state]);

  if (state === "off") return null;

  return (
    <div
      id="project-loader"
      aria-hidden
      data-leaving={state === "leaving" || undefined}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setState("off");
      }}
      className="fixed inset-0 z-[100] cursor-pointer overflow-hidden"
      style={{ background: theme.bg, color: theme.fg }}
    >
      {(wide || tall) && (
        <picture>
          {wide && tall && <source media="(orientation: portrait)" srcSet={tall.srcSet} sizes="100vw" />}
          <img
            {...(wide ?? tall)!}
            alt=""
            fetchPriority="high"
            decoding="async"
            className="pl-img absolute inset-0 h-full w-full object-cover object-top"
          />
        </picture>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ocean/90 via-ocean/35 to-ocean/10" />

      <div className="absolute inset-x-0 bottom-0 px-5 pb-10 text-sand sm:px-8 sm:pb-14">
        <div className="mx-auto max-w-[1400px]">
          <p className="pl-kicker text-[12px] font-semibold uppercase tracking-[0.18em] text-sand/75">{kicker}</p>
          <div className="mt-3 overflow-hidden pb-[0.08em]">
            <p className="pl-title font-display text-[clamp(3rem,9vw,8rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">{title}</p>
          </div>
          <div className="mt-8 flex items-center gap-5">
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-sand/20">
              <div className="pl-bar h-full w-full rounded-full" style={{ background: theme.accent }} />
            </div>
            <span className="pl-kicker text-[11px] font-medium text-sand/60">{skipLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
