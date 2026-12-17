import Link from "next/link";
import { Screen } from "./screen";
import { SoonBadge } from "./soon-badge";

export function ProjectCard({
  href,
  title,
  summary,
  theme,
  media,
  meta,
  tags = [],
  soon,
}: {
  href: string;
  title: string;
  summary: string;
  theme: { bg: string; fg: string; accent: string };
  media: { desktop?: string };
  meta: string;
  tags?: string[];
  /** Texto do selo "Em breve". Sem ele, o card fica como sempre foi. */
  soon?: string;
}) {
  return (
    <Link href={href} transitionTypes={["nav-forward"]} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] border border-line bg-white [container-type:size]">
        <div className="transition-transform duration-[1.6s] ease-[cubic-bezier(.65,0,.35,1)] group-hover:-translate-y-[calc(100%-100cqh)]">
          <Screen src={media.desktop} title={title} summary={summary} theme={theme} sizes="(max-width: 640px) 90vw, 440px" />
        </div>
        {soon && <SoonBadge label={soon} className="absolute left-3 top-3 shadow-sm" />}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-bold tracking-tight">{title}</h3>
          <p className="mt-1 text-sm text-muted">{meta}</p>
          {tags.length > 0 && (
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {tags.map((x) => (
                <li key={x} className="rounded-md bg-ocean/[0.06] px-1.5 py-0.5 font-mono text-[10.5px] text-ocean/75">{x}</li>
              ))}
            </ul>
          )}
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line transition-all group-hover:rotate-[-45deg] group-hover:border-ocean group-hover:bg-ocean group-hover:text-sand" aria-hidden>
          →
        </span>
      </div>
    </Link>
  );
}
