import { lang as rootLang } from "next/root-params";
import type { Metadata } from "next";
import { alternatesFor, localePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { COUNTRY_FLAGS, getProjects, getProof, sectorsWithProjects } from "@/lib/projects";
import { Intro } from "@/components/intro";
import { Hero } from "@/components/hero";
import { Showcase } from "@/components/showcase";
import { Services } from "@/components/services";
import { Process } from "@/components/process";
import { About } from "@/components/about";
import { FinalCta } from "@/components/final-cta";
import { SectionHead } from "@/components/section-head";
import { PageTransition } from "@/components/page-transition";
import Link from "next/link";
import { JsonLd, personAndBusiness } from "@/lib/jsonld";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: alternatesFor((await rootLang()) as Locale, "/") };
}

export default async function Home() {
  const lang = (await rootLang()) as Locale;
  const t = await getDictionary(lang);
  const projects = getProjects(lang);
  const vitrine = projects.filter((p) => p.vitrine);
  const sectors = sectorsWithProjects(vitrine);
  const proof = getProof();

  const showcaseProjects = vitrine.map((p) => ({
    slug: p.slug,
    title: p.title,
    sector: p.sector,
    country: p.country,
    city: p.city,
    year: p.year,
    status: p.status,
    summary: p.summary,
    theme: p.theme,
    media: p.media,
    stack: p.destaques.length ? p.destaques : p.stack,
    credit: p.credit,
    ods: p.ods,
    href: localePath(lang, `/projetos/${p.slug}`),
    flag: COUNTRY_FLAGS[p.country] ?? "",
  }));

  return (
    <>
      <Intro words={t.intro.words} skipLabel={t.intro.skip} soundLabel={t.intro.sound} />
      <PageTransition>
        <main>
          <JsonLd
            data={personAndBusiness({
              lang,
              description: t.meta.description,
              services: t.services.items.map((s: { name: string }) => s.name),
              url: site.url + localePath(lang, "/"),
            })}
          />
          <Hero t={t.hero} proof={proof} waMessage={t.whatsapp.default} projectsHref="#projetos" />

          <section id="projetos" className="scroll-mt-24 px-5 pb-20 pt-28 sm:px-8 lg:pt-36">
            <div className="mx-auto max-w-[1400px]">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionHead kicker={t.showcase.kicker} title={t.showcase.title} lead={t.showcase.lead} />
                <Link href={localePath(lang, "/projetos")} transitionTypes={["nav-forward"]} className="mb-12 inline-flex items-center gap-2 border-b-2 border-sun pb-1 text-sm font-semibold">
                  {t.showcase.all} <span aria-hidden>→</span>
                </Link>
              </div>
              <Showcase projects={showcaseProjects} sectors={sectors} sectorLabels={t.sectors} t={{ ...t.showcase, odsShort: t.projects.odsShort }} odsNames={t.ods} wantTemplate={t.whatsapp.likeThis} />
            </div>
          </section>


          <Services t={t.services} />
          <Process t={t.process} />
          <About t={t.about} />
          <FinalCta t={t.cta} waMessage={t.whatsapp.default} />
        </main>
      </PageTransition>
    </>
  );
}
