"use client";

import { useMedia } from "@/lib/use-media";
import type { Shot } from "@/lib/reel";
import { ReelStage } from "./reel-stage";

type Theme = { bg: string; fg: string; accent: string };

/**
 * Palco da página do projeto: o mesmo "vídeo" da vitrine, em loop, no navegador e no celular.
 * O mouse não mexe na rolagem. A página inteira fica no app de verdade, a um clique ("Abrir o site").
 */
export function ProjectStage({
  title,
  summary,
  theme,
  reel,
  kicker,
  dot,
  live,
  openLabel,
}: {
  title: string;
  summary: string;
  theme: Theme;
  reel: Shot[];
  kicker: string;
  dot?: string;
  live?: string;
  openLabel: string;
}) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  return (
    <div>
      <ReelStage
        project={{ slug: title, title, summary, theme, reel, kicker, dot }}
        nextBg={theme.bg}
        paused={reduced}
        reduced={reduced}
        loop
        layout="page"
        desktopSizes="(max-width: 1024px) 95vw, 1100px"
        phoneSizes="260px"
      >
        {live && (
          <a
            href={live}
            target="_blank"
            rel="noopener"
            className="absolute bottom-5 right-5 z-[75] inline-flex items-center gap-2 rounded-2xl bg-ocean px-5 py-3 text-sm font-semibold text-sand opacity-90 shadow-lg transition-all hover:-translate-y-0.5 hover:opacity-100"
          >
            {openLabel} ↗
          </a>
        )}
      </ReelStage>
    </div>
  );
}
