import { Reveal } from "./reveal";

export function SectionHead({ kicker, title, lead, light }: { kicker: string; title: string; lead?: string; light?: boolean }) {
  return (
    <div className="mb-12 max-w-3xl">
      <Reveal>
        <p className={`flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] ${light ? "text-sand/60" : "text-muted"}`}>
          <span className="h-px w-8 bg-current" aria-hidden />
          {kicker}
        </p>
      </Reveal>
      <Reveal delay={0.06}>
        <h2 className="font-display mt-4 text-[clamp(2.2rem,5vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.04em]">{title}</h2>
      </Reveal>
      {lead && (
        <Reveal delay={0.12}>
          <p className={`mt-4 text-lg ${light ? "text-sand/70" : "text-muted"}`}>{lead}</p>
        </Reveal>
      )}
    </div>
  );
}
