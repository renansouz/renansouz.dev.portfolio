import Link from "next/link";

type Item = { slug: string; title: string; href: string; accent: string; sector: string; flag: string };

/** Faixa de projetos passando devagar. Para quando o mouse está em cima. */
export function ProjectStrip({ items }: { items: Item[] }) {
  if (!items.length) return null;
  const row = [...items, ...items, ...items];
  return (
    <div className="marquee relative overflow-hidden border-y border-line py-5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className="marquee-track flex w-max gap-10">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 gap-10" aria-hidden={k === 1}>
            {row.map((p, i) => (
              <Link key={`${k}-${i}`} href={p.href} tabIndex={k === 1 ? -1 : undefined} className="group flex items-center gap-3 whitespace-nowrap">
                <span className="h-3 w-3 rounded-full transition-transform group-hover:scale-150" style={{ background: p.accent }} />
                <span className="font-display text-3xl font-bold tracking-[-0.03em] text-ocean/85 transition-colors group-hover:text-ocean sm:text-4xl">{p.title}</span>
                <span className="text-sm text-muted">
                  {p.flag} {p.sector}
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
