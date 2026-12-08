import { site, whatsappLink } from "@/lib/site";
import { Reveal } from "./reveal";
import { ChatIcon } from "./chat-icon";

export function FinalCta({ t, waMessage }: { t: { title: string; text: string; button: string; email: string }; waMessage: string }) {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative overflow-hidden rounded-[32px] bg-sun px-6 py-24 text-center sm:py-32">
        <div className="paper-grid pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply" aria-hidden />
        <Reveal>
          <h2 className="font-display relative mx-auto max-w-4xl text-[clamp(3rem,9vw,8rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">{t.title}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="relative mx-auto mt-6 max-w-xl text-lg text-ocean/80">{t.text}</p>
        </Reveal>
        <Reveal delay={0.18} className="relative mt-10 flex flex-col items-center gap-4">
          <a
            href={whatsappLink(waMessage)}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-3 rounded-2xl bg-ocean px-7 py-4 text-lg font-semibold text-sand transition-transform hover:-translate-y-0.5"
          >
            <ChatIcon className="h-5 w-5" /> {t.button}
          </a>
          <a href={`mailto:${site.email}`} className="text-sm font-medium underline decoration-ocean/30 underline-offset-4 hover:decoration-ocean">
            {t.email}: {site.email}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
