import { Reveal } from "./reveal";
import { SectionHead } from "./section-head";

export function Process({ t }: { t: { kicker: string; title: string; steps: { name: string; text: string }[] } }) {
  return (
    <section id="como-funciona" className="scroll-mt-24 bg-ocean px-5 py-28 text-sand sm:px-8 lg:py-36">
      <div className="mx-auto max-w-[1400px]">
        <SectionHead kicker={t.kicker} title={t.title} light />
        <ol className="grid gap-px overflow-hidden rounded-[28px] bg-sand/12 md:grid-cols-3">
          {t.steps.map((s, i) => (
            <Reveal as="li" key={s.name} delay={i * 0.1} className="relative bg-ocean p-8 sm:p-10">
              <span className="font-display block text-[7rem] font-extrabold leading-none tracking-[-0.06em] text-sand/8">{i + 1}</span>
              <h3 className="font-hand -mt-10 text-5xl text-sun">{s.name}</h3>
              <p className="mt-4 max-w-sm text-base leading-relaxed text-sand/75">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
