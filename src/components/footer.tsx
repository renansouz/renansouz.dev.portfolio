import Link from "next/link";
import { locales, localePath, type Locale } from "@/i18n/config";
import { site, whatsappLink } from "@/lib/site";
import { ChatIcon } from "./chat-icon";

type T = {
  rights: string;
  top: string;
  pitch: string;
  navTitle: string;
  servicesTitle: string;
  contactTitle: string;
  langTitle: string;
  talk: string;
};

export function Footer({
  lang,
  t,
  nav,
  services,
  waMessage,
}: {
  lang: Locale;
  t: T;
  nav: { projects: string; services: string; process: string; about: string };
  services: string[];
  waMessage: string;
}) {
  const home = lang === "pt" ? "" : `/${lang}`;
  const head = "text-[11px] font-semibold uppercase tracking-[0.22em] text-sand/45";
  const link = "text-sand/80 transition-colors hover:text-sun";
  return (
    <footer className="mt-3 bg-ocean px-5 pb-8 pt-20 text-sand sm:px-8">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-sun font-display text-sm font-bold text-ocean">RS</span>
              <span className="font-display text-lg font-semibold">Renan Souza</span>
            </div>
            <p className="mt-5 text-[15px] leading-relaxed text-sand/70">{t.pitch}</p>
            <a
              href={whatsappLink(waMessage)}
              target="_blank"
              rel="noopener"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sun px-4 py-2.5 text-sm font-semibold text-ocean transition-transform hover:-translate-y-0.5"
            >
              <ChatIcon /> {t.talk}
            </a>
          </div>

          <nav aria-label={t.navTitle}>
            <div className={head}>{t.navTitle}</div>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              <li><a className={link} href={`${home}/#projetos`}>{nav.projects}</a></li>
              <li><a className={link} href={`${home}/#servicos`}>{nav.services}</a></li>
              <li><a className={link} href={`${home}/#como-funciona`}>{nav.process}</a></li>
              <li><a className={link} href={`${home}/#sobre`}>{nav.about}</a></li>
            </ul>
          </nav>

          <div>
            <div className={head}>{t.servicesTitle}</div>
            <ul className="mt-4 space-y-2.5 text-[15px] text-sand/80">
              {services.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className={head}>{t.contactTitle}</div>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              <li><a className={link} href={site.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a></li>
              <li><a className={link} href={site.github} target="_blank" rel="noopener">GitHub ↗</a></li>
              <li><a className={`${link} break-all`} href={`mailto:${site.email}`}>{site.email}</a></li>
            </ul>
            <div className={`${head} mt-8`}>{t.langTitle}</div>
            <div className="mt-3 flex gap-1.5 text-xs font-semibold">
              {locales.map((l) => (
                <Link key={l} href={localePath(l, "/")} hrefLang={l} className={`rounded-full px-3 py-1.5 uppercase ${l === lang ? "bg-sand text-ocean" : "border border-sand/20 text-sand/70 hover:border-sand/50"}`}>
                  {l}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="font-display mt-20 select-none text-[19vw] font-extrabold leading-[0.78] tracking-[-0.06em] text-sand/[0.06]" style={{ fontVariationSettings: '"wdth" 75' }} aria-hidden>
          Renan Souza
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-sand/15 pt-6 text-sm text-sand/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2027{" "}
            <a href={site.linkedin} target="_blank" rel="noopener" className="font-semibold text-sand underline decoration-sun decoration-2 underline-offset-4 hover:text-sun">
              Renan Souza
            </a>
          </p>
          <a href="#top" className="hover:text-sun">
            {t.top} ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
