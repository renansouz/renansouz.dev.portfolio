"use client";

import Image from "next/image";
import { useState } from "react";

type Theme = { bg: string; fg: string; accent: string };

/**
 * Tela provisória desenhada em código, com as cores do projeto.
 * Some sozinha quando existir public/projects/<slug>/desktop.webp ou mobile.webp.
 */
function MockPage({ title, summary, theme, mobile }: { title: string; summary: string; theme: Theme; mobile?: boolean }) {
  const { bg, fg, accent } = theme;
  const soft = `color-mix(in oklab, ${fg} 9%, ${bg})`;
  const softer = `color-mix(in oklab, ${fg} 5%, ${bg})`;
  const cols = mobile ? 2 : 3;
  return (
    <div style={{ background: bg, color: fg }} className={mobile ? "px-3.5 pb-6 pt-8" : "px-[6%] pb-12 pt-5"}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="block h-4 w-4 rounded-[5px]" style={{ background: accent }} />
          <span className={`font-display font-bold tracking-tight ${mobile ? "text-[10px]" : "text-[13px]"}`}>{title}</span>
        </div>
        {!mobile && (
          <div className="flex gap-3 opacity-60">
            {[38, 30, 44].map((w, i) => (
              <span key={i} className="block h-1.5 rounded-full" style={{ width: w, background: fg }} />
            ))}
          </div>
        )}
        <span className="block h-5 rounded-full px-2" style={{ background: accent, width: mobile ? 22 : 74 }} />
      </div>

      <div className={mobile ? "pt-8" : "grid grid-cols-[1.1fr_1fr] items-center gap-[5%] pt-14"}>
        <div>
          <div className={`font-display font-extrabold leading-[0.95] tracking-tight ${mobile ? "text-[22px]" : "text-[clamp(22px,3.4cqw,46px)]"}`}>{title}</div>
          <p className={`mt-3 opacity-70 ${mobile ? "text-[9px] leading-snug" : "text-[clamp(9px,1.05cqw,14px)] leading-snug"}`}>{summary}</p>
          <div className="mt-4 flex gap-2">
            <span className="block h-6 rounded-lg" style={{ background: accent, width: mobile ? 70 : 110 }} />
            <span className="block h-6 rounded-lg" style={{ background: soft, width: mobile ? 50 : 84 }} />
          </div>
        </div>
        <div className={`${mobile ? "mt-6 aspect-[4/3]" : "aspect-[4/3.4]"} rounded-2xl`} style={{ background: `linear-gradient(135deg, ${accent}, color-mix(in oklab, ${accent} 40%, ${bg}))` }} />
      </div>

      <div className={`grid gap-2.5 ${mobile ? "mt-6" : "mt-16 gap-4"}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
        {Array.from({ length: cols * 3 }).map((_, i) => (
          <div key={i} className="rounded-xl p-2" style={{ background: softer }}>
            <div className="aspect-square rounded-lg" style={{ background: i % 4 === 1 ? `color-mix(in oklab, ${accent} 35%, ${bg})` : soft }} />
            <span className="mt-2 block h-1.5 w-3/4 rounded-full opacity-70" style={{ background: fg }} />
            <span className="mt-1.5 block h-1.5 w-1/3 rounded-full" style={{ background: accent }} />
          </div>
        ))}
      </div>

      <div className={`rounded-2xl ${mobile ? "mt-6 p-4" : "mt-16 p-8"}`} style={{ background: fg, color: bg }}>
        <div className={`font-display font-bold ${mobile ? "text-sm" : "text-2xl"}`}>{title}</div>
        <span className="mt-3 block h-6 w-28 rounded-lg" style={{ background: accent }} />
      </div>
    </div>
  );
}

export function Screen({
  src,
  title,
  summary,
  theme,
  mobile,
  sizes,
  eager,
}: {
  src?: string;
  title: string;
  summary: string;
  theme: Theme;
  mobile?: boolean;
  sizes: string;
  eager?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  if (!src) return <MockPage title={title} summary={summary} theme={theme} mobile={mobile} />;
  return (
    <div className="relative">
      {!loaded && <div className="skeleton absolute inset-0 min-h-[100cqh]" />}
      <Image
        src={src}
        alt={title}
        width={mobile ? 390 : 1440}
        height={mobile ? 2400 : 4000}
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className={`h-auto w-full transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
        onLoad={() => setLoaded(true)}
        // se a imagem carregou antes do React hidratar, o onLoad não dispara
        ref={(el) => {
          if (el?.complete && el.naturalWidth > 0) setLoaded(true);
        }}
      />
    </div>
  );
}
