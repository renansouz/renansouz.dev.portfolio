import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { lang as rootLang } from "next/root-params";
import { locales, localePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { COUNTRY_FLAGS, SECTOR_COLORS, getProject, getProjects, measureReel } from "@/lib/projects";
import { site, whatsappLink } from "@/lib/site";
import { JsonLd, PERSON_ID } from "@/lib/jsonld";
import { PageTransition } from "@/components/page-transition";
import { Reveal } from "@/components/reveal";
import { ProjectStage } from "@/components/project-stage";
import { ChatIcon } from "@/components/chat-icon";
import { ProjectLoader } from "@/components/project-loader";

export function generateStaticParams() {
  // Só gera a página nos idiomas em que o projeto tem texto
  const seen = new Set<string>();
  for (const l of locales) for (const p of getProjects(l)) seen.add(p.slug);
  return [...seen].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/projetos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const lang = (await rootLang()) as Locale;
  const p = getProject(lang, slug);
  if (!p) return {};
  const languages = Object.fromEntries(
    locales.filter((x) => getProject(x, slug)).map((x) => [x === "pt" ? "pt-BR" : x, localePath(x, `/projetos/${slug}`)]),
  );
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: localePath(lang, `/projetos/${slug}`), languages },
    openGraph: { title: p.title, description: p.summary, images: p.media.desktop ? [{ url: p.media.desktop }] : undefined },
  };
}

export default async function ProjectPage({ params }: PageProps<"/[lang]/projetos/[slug]">) {
  const { slug } = await params;
  const lang = (await rootLang()) as Locale;
  const t = await getDictionary(lang);
  const all = getProjects(lang);
  const p = all.find((x) => x.slug === slug);
  if (!p) notFound();
  const next = all[(all.indexOf(p) + 1) % all.length];

  const facts = [
    [t.projects.year, String(p.year)],
    [t.projects.place, `${COUNTRY_FLAGS[p.country] ?? ""} ${p.city}`],
    [t.projects.type, t.sectors[p.sector]],
  ];

  return (
    <>
    <ProjectLoader
      key={p.slug}
      slug={p.slug}
      title={p.title}
      kicker={`${t.sectors[p.sector]} · ${p.city} · ${p.year}`}
      theme={p.theme}
      media={p.media}
      skipLabel={t.projects.skip}
    />
    <PageTransition>
      <main className="px-5 pb-24 pt-32 sm:px-8">
        <div className="mx-auto max-w-[1400px]">
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": p.links.live ? "WebApplication" : "CreativeWork",
              name: p.title,
              description: p.details ?? p.summary,
              url: site.url + localePath(lang, `/projetos/${p.slug}`),
              ...(p.links.live ? { sameAs: p.links.live, applicationCategory: "BusinessApplication", operatingSystem: "Web" } : {}),
              ...(p.links.repo ? { codeRepository: p.links.repo } : {}),
              ...(p.media.desktop ? { image: site.url + p.media.desktop } : {}),
              dateCreated: String(p.year),
              inLanguage: lang === "pt" ? "pt-BR" : lang,
              creator: { "@id": PERSON_ID },
              keywords: [t.sectors[p.sector], ...p.stack].join(", "),
              locationCreated: { "@type": "Place", name: p.city, address: { "@type": "PostalAddress", addressCountry: p.country } },
            }}
          />
          <Link href={localePath(lang, "/projetos")} transitionTypes={["nav-back"]} className="text-sm font-medium text-muted hover:text-ocean">
            ← {t.projects.back}
          </Link>
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-end">
            <div>
              <Reveal>
                <h1 className="font-display text-[clamp(3rem,8vw,7rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">{p.title}</h1>
              </Reveal>
              <Reveal delay={0.08}>
                <p className="mt-6 max-w-lg text-xl leading-relaxed text-ocean/80">{p.summary}</p>
              </Reveal>
              {p.destaques.length > 0 && (
                <Reveal delay={0.11}>
                  <ul className="mt-6 flex max-w-lg flex-wrap gap-2">
                    {p.destaques.map((x) => (
                      <li key={x} className="rounded-full border border-ocean/15 bg-white/60 px-3 py-1.5 text-[13px] font-semibold">{x}</li>
                    ))}
                  </ul>
                </Reveal>
              )}
              <Reveal delay={0.14} className="mt-8 flex flex-wrap gap-3">
                <a
                  href={whatsappLink(t.whatsapp.likeThis.replace("{project}", p.title))}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 rounded-2xl bg-ocean px-5 py-3 text-sm font-semibold text-sand"
                >
                  <ChatIcon /> {p.sector === "sistemas-ia" || p.sector === "apps" ? t.showcase.wantSystem : t.showcase.want}
                </a>
                {p.links.repo && (
                  <a href={p.links.repo} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-2xl border border-ocean/20 px-5 py-3 text-sm font-semibold hover:border-ocean">
                    {t.projects.code} ↗
                  </a>
                )}
                {p.links.live && (
                  <a href={p.links.live} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-2xl border border-ocean/20 px-5 py-3 text-sm font-semibold hover:border-ocean">
                    {t.projects.visit} ↗
                  </a>
                )}
              </Reveal>
            </div>
            <Reveal delay={0.1}>
              <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-3xl border border-line bg-line">
                {facts.map(([k, v]) => (
                  <div key={k} className="bg-sand p-5">
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{k}</dt>
                    <dd className="mt-2 font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          {(p.details || p.stack.length > 0) && (
            <section className="mt-16 grid gap-12 lg:grid-cols-2 lg:items-start">
              <div>
                {p.details && (
                  <Reveal>
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">{t.projects.about}</h2>
                    <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ocean/85">{p.details}</p>
                    {p.credit && <p className="mt-4 text-sm text-muted">{p.credit}</p>}
                  </Reveal>
                )}
                {p.stack.length > 0 && (
                  <Reveal delay={0.06} className="mt-10">
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">{t.projects.stack}</h2>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {p.stack.map((x) => (
                        <li key={x} className="rounded-lg border border-line bg-white/60 px-3 py-1.5 font-mono text-[13px]">{x}</li>
                      ))}
                    </ul>
                  </Reveal>
                )}
                {p.ods.length > 0 && (
                  <Reveal delay={0.1} className="mt-10">
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">{t.projects.ods}</h2>
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {p.ods.map((n) => (
                        <li key={n} className="flex items-center gap-3 rounded-2xl border border-line bg-white/60 p-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sun font-display text-lg font-extrabold text-ocean">{n}</span>
                          <span className="text-sm font-medium leading-snug">{(t.ods as Record<string, string>)[String(n)]}</span>
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                )}
              </div>
            </section>
          )}

          <Reveal delay={0.15} className="mt-14">
            <ProjectStage
              title={p.title}
              summary={p.summary}
              theme={p.theme}
              reel={await measureReel(p.reel)}
              kicker={`${t.sectors[p.sector]} · ${p.city}`}
              dot={SECTOR_COLORS[p.sector]}
              live={p.links.live}
              openLabel={t.projects.visit}
            />
          </Reveal>

          {next && next.slug !== p.slug && (
            <Link href={localePath(lang, `/projetos/${next.slug}`)} transitionTypes={["nav-forward"]} className="group mt-24 flex items-end justify-between gap-6 border-t border-line pt-8">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">{t.projects.next}</div>
                <div className="font-display mt-3 text-[clamp(2.4rem,6vw,5rem)] font-extrabold leading-none tracking-[-0.045em] transition-transform duration-500 group-hover:translate-x-3">{next.title}</div>
              </div>
              <span className="grid h-16 w-16 place-items-center rounded-full bg-ocean text-2xl text-sand transition-transform group-hover:-rotate-45" aria-hidden>
                →
              </span>
            </Link>
          )}
        </div>
      </main>
    </PageTransition>
    </>
  );
}
