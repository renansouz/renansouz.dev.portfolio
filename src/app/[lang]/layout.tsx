import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Bricolage_Grotesque, Caveat, Geist, Geist_Mono } from "next/font/google";
import { lang as rootLang } from "next/root-params";
import { hasLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { site } from "@/lib/site";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SoundProvider } from "@/components/sound-provider";
import { SmoothScroll } from "@/components/smooth-scroll";
import { MotionRoot } from "@/components/motion-config";
import "../globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", axes: ["wdth", "opsz"], display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", weight: ["500", "700"], display: "swap" });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const l = await rootLang();
  if (!hasLocale(l)) return {};
  const t = await getDictionary(l);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: `%s · Renan Souza` },
    description: t.meta.description,
    openGraph: {
      title: t.meta.title,
      description: t.meta.description,
      type: "website",
      siteName: "Renan Souza",
      url: site.url,
      locale: l === "pt" ? "pt_BR" : l === "es" ? "es_ES" : "en_US",
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Renan Souza" }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/og.jpg"] },
    authors: [{ name: "Renan Souza", url: site.linkedin }],
    creator: "Renan Souza",
  };
}

export const viewport: Viewport = { themeColor: "#F3EEE4" };

// Decide antes da primeira pintura se a intro aparece: só na home, só na primeira visita,
// nunca com "reduzir movimento". ?intro=1 força para testar.
// Abertura de projeto: esconde antes de pintar se o projeto já foi aberto nesta sessão.
const introScript = `(function(){try{var d=document.documentElement,s=location.search;var force=s.indexOf('intro=1')>-1;var home=/^\\/(en|es)?\\/?$/.test(location.pathname);var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!force&&(!home||rm||localStorage.getItem('rs-intro')))d.setAttribute('data-intro','skip');var m=location.pathname.match(/\\/projetos\\/([^\\/]+)/);if(m&&sessionStorage.getItem('rs-pl:'+decodeURIComponent(m[1]))==='1')d.setAttribute('data-pl','skip')}catch(e){}})()`;

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const l = await rootLang();
  if (!hasLocale(l)) notFound();
  const lang = l as Locale;
  const t = await getDictionary(lang);

  return (
    <html lang={lang === "pt" ? "pt-BR" : lang} className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body id="top" className="grain min-h-screen">
        <MotionRoot>
          <SoundProvider>
            <SmoothScroll />
            <Header lang={lang} t={t.nav} waMessage={t.whatsapp.default} />
            {children}
            <Footer lang={lang} t={t.footer} nav={t.nav} services={t.services.items.map((s) => s.name)} waMessage={t.whatsapp.default} />
          </SoundProvider>
        </MotionRoot>
      </body>
    </html>
  );
}
