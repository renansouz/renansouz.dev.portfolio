import { site } from "./site";

/** Dados estruturados (schema.org) para Google e buscadores de IA. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const PERSON_ID = `${site.url}/#renan`;
export const BUSINESS_ID = `${site.url}/#servicos`;

export function personAndBusiness(opts: { lang: string; description: string; services: string[]; url: string }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Renan Souza",
        url: site.url,
        image: `${site.url}/renan/ilustracao.webp`,
        jobTitle: "Software Developer",
        knowsAbout: ["Web development", "Next.js", "React", "Machine learning", "Artificial intelligence", "UI/UX"],
        alumniOf: [{ "@type": "CollegeOrUniversity", name: "FIAP" }, { "@type": "EducationalOrganization", name: "Greystone College" }],
        sameAs: [site.linkedin, site.github],
      },
      {
        "@type": "ProfessionalService",
        "@id": BUSINESS_ID,
        name: "Renan Souza · Sites e sistemas",
        url: opts.url,
        description: opts.description,
        image: `${site.url}/og.jpg`,
        founder: { "@id": PERSON_ID },
        email: site.email,
        telephone: `+${site.whatsapp}`,
        areaServed: ["BR", "CA", "US", "PT", "Worldwide"],
        availableLanguage: ["pt-BR", "en", "es"],
        sameAs: [site.linkedin, site.github],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Serviços",
          itemListElement: opts.services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s } })),
        },
      },
    ],
  };
}
