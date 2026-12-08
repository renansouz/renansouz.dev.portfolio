import { site } from "@/lib/site";
import { Reveal } from "./reveal";

type Row = { when?: string; name: string; role: string; plain: string };
type T = { kicker: string; statement: string; linkedin: string; workTitle: string; eduTitle: string; work: Row[]; edu: Row[] };

/** **palavra** vira destaque com o marca-texto amarelo. */
function Highlight({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") ? (
          <span key={i} className="bg-[linear-gradient(transparent_62%,var(--sun)_62%,var(--sun)_92%,transparent_92%)] px-0.5">
            {part.slice(2, -2)}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function List({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">{title}</h3>
      <ul className="mt-3 border-t border-ocean/15">
        {rows.map((r, i) => (
          <Reveal as="li" key={r.name} delay={i * 0.05} className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b border-ocean/15 py-5">
            <div className="flex items-baseline gap-3">
              <span className="h-2 w-2 shrink-0 -translate-y-0.5 rounded-full bg-ocean/15 transition-colors duration-300 group-hover:bg-sun" aria-hidden />
              <span className="font-display text-xl font-bold tracking-tight sm:text-2xl">{r.name}</span>
              <span className="hidden text-[15px] text-ocean/70 sm:inline">{r.role}</span>
            </div>
            <span className="font-mono text-xs text-muted">{r.when}</span>
            <p className="col-span-2 pl-5 text-sm text-muted">
              <span className="sm:hidden">{r.role} · </span>
              {r.plain}
            </p>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

export function About({ t }: { t: T }) {
  return (
    <section id="sobre" className="scroll-mt-24 px-5 py-28 sm:px-8 lg:py-36">
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
            <span className="h-px w-8 bg-current" aria-hidden />
            {t.kicker}
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <p className="font-display mt-6 max-w-5xl text-[clamp(1.9rem,4.2vw,3.8rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
            <Highlight text={t.statement} />
          </p>
        </Reveal>
        <Reveal delay={0.12}>
          <a href={site.linkedin} target="_blank" rel="noopener" className="mt-8 inline-flex items-center gap-2 border-b-2 border-sun pb-1 font-semibold">
            {t.linkedin} <span aria-hidden>↗</span>
          </a>
        </Reveal>
        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <List title={t.workTitle} rows={t.work} />
          <List title={t.eduTitle} rows={t.edu} />
        </div>
      </div>
    </section>
  );
}
