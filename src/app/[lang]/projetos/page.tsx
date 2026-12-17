import type { Metadata } from "next";
import { lang as rootLang } from "next/root-params";
import { alternatesFor, localePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { COUNTRY_FLAGS, SECTOR_COLORS, getProjects, sectorsWithProjects } from "@/lib/projects";
import { PageTransition } from "@/components/page-transition";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";

export async function generateMetadata(): Promise<Metadata> {
  const lang = (await rootLang()) as Locale;
  const t = await getDictionary(lang);
  return { title: t.projects.title, description: t.projects.lead, alternates: alternatesFor(lang, "/projetos") };
}

export default async function ProjectsPage() {
  const lang = (await rootLang()) as Locale;
  const t = await getDictionary(lang);
  const projects = getProjects(lang);
  const sectors = sectorsWithProjects(projects);

  return (
    <PageTransition>
      <main className="px-5 pb-28 pt-36 sm:px-8">
        <div className="mx-auto max-w-[1400px]">
          <Reveal>
            <h1 className="font-display text-[clamp(3rem,9vw,8rem)] font-extrabold leading-[0.86] tracking-[-0.05em]">{t.projects.title}</h1>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-6 max-w-xl text-lg text-muted">{t.projects.lead}</p>
          </Reveal>

          {sectors.map((s) => (
            <section key={s} id={s} className="mt-20 scroll-mt-28">
              <h2 className="flex items-baseline gap-3 border-b border-line pb-4 font-display text-2xl font-bold tracking-tight">
                <span aria-hidden className="h-3 w-3 self-center rounded-full" style={{ background: SECTOR_COLORS[s] }} />
                {t.sectors[s]}
                <span className="font-mono text-sm font-normal text-muted">{projects.filter((p) => p.sector === s).length}</span>
              </h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {projects
                  .filter((p) => p.sector === s)
                  .map((p, i) => (
                    <Reveal key={p.slug} delay={i * 0.06}>
                      <ProjectCard
                        href={localePath(lang, `/projetos/${p.slug}`)}
                        title={p.title}
                        summary={p.summary}
                        theme={p.theme}
                        media={p.media}
                        meta={`${COUNTRY_FLAGS[p.country] ?? ""} ${p.city} · ${p.year}`}
                        tags={p.destaques}
                      />
                    </Reveal>
                  ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </PageTransition>
  );
}
