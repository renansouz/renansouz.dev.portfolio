"use client";

import { useState } from "react";
import { useMedia } from "@/lib/use-media";
import { Screen } from "./screen";
import { ScrollingScreen } from "./showcase";

type Theme = { bg: string; fg: string; accent: string };

/**
 * Palco da página do projeto: navegador e celular com altura fixa, rolando devagar.
 * A página inteira fica no app de verdade, a um clique ("Abrir o app").
 */
export function ProjectStage({
  title,
  summary,
  theme,
  media,
  live,
  openLabel,
}: {
  title: string;
  summary: string;
  theme: Theme;
  media: { desktop?: string; mobile?: string };
  live?: string;
  openLabel: string;
}) {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const [scrub, setScrub] = useState<number | null>(null);

  return (
    <div className="relative grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,220px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,260px)]">
      <div
        className="group relative overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_40px_80px_-40px_rgba(14,42,58,.45)]"
        onMouseMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          setScrub(Math.min(1, Math.max(0, (e.clientY - b.top - 40) / (b.height - 40))));
        }}
        onMouseLeave={() => setScrub(null)}
      >
        <div className="flex h-10 items-center gap-1.5 border-b border-ocean/10 bg-sand-2/70 px-4">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
          ))}
        </div>
        <div className="relative aspect-[16/10] overflow-hidden [container-type:size]" style={{ background: theme.bg }}>
          <ScrollingScreen paused={false} reduced={reduced} scrub={scrub}>
            <Screen src={media.desktop} title={title} summary={summary} theme={theme} sizes="(max-width: 1024px) 95vw, 1100px" eager />
          </ScrollingScreen>
          {live && (
            <a
              href={live}
              target="_blank"
              rel="noopener"
              className="absolute bottom-5 right-5 inline-flex items-center gap-2 rounded-2xl bg-ocean px-5 py-3 text-sm font-semibold text-sand opacity-90 shadow-lg transition-all hover:-translate-y-0.5 hover:opacity-100"
            >
              {openLabel} ↗
            </a>
          )}
        </div>
      </div>

      {media.mobile && (
        <div className="mx-auto w-[min(70vw,260px)] md:w-full">
          <div className="rounded-[2.2rem] bg-ocean p-2 shadow-[0_30px_60px_-24px_rgba(14,42,58,.7)]">
            <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.8rem] [container-type:size]" style={{ background: theme.bg }}>
              <span className="absolute left-1/2 top-1.5 z-10 h-[14px] w-[32%] -translate-x-1/2 rounded-full bg-ocean" />
              <ScrollingScreen paused={false} reduced={reduced} scrub={null} slow>
                <Screen mobile src={media.mobile} title={title} summary={summary} theme={theme} sizes="260px" eager />
              </ScrollingScreen>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
