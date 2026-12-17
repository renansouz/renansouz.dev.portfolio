import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Locale } from "@/i18n/config";
import { DESK_FRAME, PHONE_FRAME, type Shot } from "./reel";

export type { Shot };

export const SECTORS = [
  // Ordem das abas da vitrine. Poucas e amplas: cada uma junta 2 ou 3 projetos parecidos, o resto vai para "outros".
  // Categoria sem projeto não aparece. Para uma nova, some aqui, em SECTOR_COLORS e nos 3 dicionários.
  "restaurantes",
  "beleza-bem-estar",
  "comercio",
  "apps",
  "sistemas-ia",
  "outros",
] as const;
export type Sector = (typeof SECTORS)[number];

/** Bolinha de cor de cada categoria (vitrine e lista de projetos). */
export const SECTOR_COLORS: Record<Sector, string> = {
  restaurantes: "#E5484D",
  "beleza-bem-estar": "#D6409F",
  comercio: "#30A46C",
  apps: "#3E63DD",
  "sistemas-ia": "#F2B705",
  outros: "#8B8D98",
};

// "em-breve": pronto, mas ainda sem deploy (sem selo no site). Assim que o project.json ganhar "url", vira "no-ar" sozinho.
export const STATUSES = ["prototipo", "no-ar", "em-uso", "estudo", "em-breve"] as const;
export type Status = (typeof STATUSES)[number];

export const COUNTRY_FLAGS: Record<string, string> = {
  BR: "🇧🇷",
  CA: "🇨🇦",
  US: "🇺🇸",
  PT: "🇵🇹",
};

export type Project = {
  slug: string;
  title: string;
  sector: Sector;
  country: string;
  city: string;
  year: number;
  status: Status;
  kind: string;
  order: number;
  vitrine: boolean;
  /** false esconde o projeto do site publicado (lista, vitrine, página, sitemap). Padrão: true. */
  publicado: boolean;
  /** Endereço do site no ar. Vem de "url" (ou do antigo "links.live"). Sem ele, não há botão de visitar. */
  links: { live?: string; repo?: string };
  theme: { bg: string; fg: string; accent: string };
  summary: Partial<Record<Locale, string>> & { pt: string };
  /** Texto mais longo para a página do projeto (opcional). */
  details?: Partial<Record<Locale, string>>;
  /** Crédito curto, ex.: "Projeto em equipe · FIAP" (opcional). */
  credit?: Partial<Record<Locale, string>>;
  /** 2 a 4 selos curtos com o que o projeto entrega (ex.: "Desempenho 100"). Aparecem no card e na página. */
  destaques?: Partial<Record<Locale, string[]>>;
  stack: string[];
  /** Objetivos de Desenvolvimento Sustentável da ONU, de 1 a 17. */
  ods: number[];
  media: { desktop?: string; mobile?: string; loop?: string; poster?: string };
  /** Telas do "vídeo" da vitrine, na ordem. Vem de reel/desktop-1.webp, reel/mobile-1.webp…; sem a pasta, usa desktop + mobile. */
  reel: Shot[];
};

/** Projeto já com o texto no idioma pedido, pronto para ir ao cliente. */
export type LocalizedProject = Omit<Project, "summary" | "details" | "credit" | "destaques"> & {
  summary: string;
  details?: string;
  credit?: string;
  /** Selos no idioma pedido; sem eles, vazio. */
  destaques: string[];
};


/** Largura e altura de .webp, .png ou .jpg lendo só o cabeçalho. */
function imageSize(file: string): { w: number; h: number } | null {
  try {
    // Lido como texto latin1 (1 byte por caractere) e sem Buffer: no dev, ler como Buffer
    // dispara o aviso de "valor instável durante o prerender" do Next.
    const s = fs.readFileSync(file, "latin1");
    const u8 = (i: number) => s.charCodeAt(i) & 0xff;
    const le16 = (i: number) => u8(i) | (u8(i + 1) << 8);
    const le24 = (i: number) => le16(i) | (u8(i + 2) << 16);
    const be16 = (i: number) => (u8(i) << 8) | u8(i + 1);
    const be32 = (i: number) => ((u8(i) << 24) >>> 0) + (u8(i + 1) << 16) + (u8(i + 2) << 8) + u8(i + 3);
    if (s.slice(0, 4) === "RIFF" && s.slice(8, 12) === "WEBP") {
      const c = s.slice(12, 16);
      if (c === "VP8X") return { w: 1 + le24(24), h: 1 + le24(27) };
      if (c === "VP8 ") return { w: le16(26) & 0x3fff, h: le16(28) & 0x3fff };
      const v = (le16(21) | (le16(23) << 16)) >>> 0;
      return { w: (v & 0x3fff) + 1, h: ((v >>> 14) & 0x3fff) + 1 };
    }
    if (s.slice(1, 4) === "PNG") return { w: be32(16), h: be32(20) };
    if (u8(0) === 0xff && u8(1) === 0xd8) {
      let i = 2;
      while (i + 9 < s.length) {
        const marker = u8(i + 1);
        if (marker >= 0xc0 && marker <= 0xc3) return { w: be16(i + 7), h: be16(i + 5) };
        i += 2 + be16(i + 2);
      }
    }
  } catch {}
  return null;
}

const ratio = (url: string, fallback: number) => {
  const s = imageSize(path.join(process.cwd(), "public", url));
  return s ? s.h / s.w : fallback;
};

/**
 * Mede as telas do vídeo (quanto cada uma precisa rolar). Em cache de propósito:
 * ler arquivo durante a renderização faz o Next acusar "valor instável no prerender" no dev.
 */
export async function measureReel(reel: Shot[]): Promise<Shot[]> {
  "use cache";
  return reel.map((s) => ({
    ...s,
    dr: s.d ? ratio(s.d, DESK_FRAME) : DESK_FRAME,
    mr: s.m ? ratio(s.m, PHONE_FRAME) : PHONE_FRAME,
  }));
}

const ROOT = path.join(process.cwd(), "public", "projects");

/**
 * Projetos com "publicado": false só aparecem no `npm run dev`, para você revisar.
 * No build de produção somem de tudo. Para conferir um build local com eles: MOSTRAR_ESCONDIDOS=1 npm run build.
 */
const SHOW_HIDDEN = process.env.NODE_ENV !== "production" || process.env.MOSTRAR_ESCONDIDOS === "1";

function fail(slug: string, msg: string): never {
  throw new Error(`[projetos] public/projects/${slug}/project.json: ${msg}`);
}

function readProject(slug: string): Project {
  const file = path.join(ROOT, slug, "project.json");
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    fail(slug, `não consegui ler o arquivo (${(e as Error).message})`);
  }
  for (const key of ["title", "sector", "country", "city", "year", "status", "summary"]) {
    if (raw[key] === undefined || raw[key] === "") fail(slug, `falta o campo "${key}"`);
  }
  if (!SECTORS.includes(raw.sector as Sector)) fail(slug, `setor "${raw.sector}" não existe`);
  if (!STATUSES.includes(raw.status as Status)) fail(slug, `status "${raw.status}" não existe`);
  const summary = raw.summary as Project["summary"];
  if (!summary?.pt) fail(slug, `falta "summary.pt"`);
  const stack = raw.stack ?? [];
  if (!Array.isArray(stack) || stack.some((x) => typeof x !== "string")) fail(slug, `"stack" precisa ser uma lista de textos`);
  const destaques = raw.destaques as Project["destaques"];
  if (destaques && Object.values(destaques).some((l) => !Array.isArray(l) || l.some((x) => typeof x !== "string"))) fail(slug, `"destaques" precisa ser {"pt": ["…"], "en": [...], "es": [...]}`);
  const ods = raw.ods ?? [];
  if (!Array.isArray(ods) || ods.some((n) => !Number.isInteger(n) || n < 1 || n > 17)) fail(slug, `"ods" precisa ser uma lista de números de 1 a 17`);

  const links = { ...((raw.links as Project["links"]) ?? {}) };
  if (raw.url !== undefined) {
    if (typeof raw.url !== "string" || !/^https?:\/\//.test(raw.url)) fail(slug, `"url" precisa começar com https://`);
    links.live = raw.url;
  }
  // Ganhou url: sai do "em breve" sem precisar mexer no status.
  const status = raw.status === "em-breve" && links.live ? "no-ar" : (raw.status as Status);

  // Aceita .webp, .png ou .jpg. O primeiro que existir ganha.
  const find = (base: string, exts: string[]) => {
    const ext = exts.find((e) => fs.existsSync(path.join(ROOT, slug, `${base}.${e}`)));
    return ext ? `/projects/${slug}/${base}.${ext}` : undefined;
  };
  const IMG = ["webp", "png", "jpg", "jpeg"];
  const desktop = find("desktop", IMG);
  const mobile = find("mobile", IMG);

  // reel/desktop-1.webp, reel/desktop-2.webp… (e mobile-N com o mesmo número). Sem pasta: uma tela só, a página inteira.
  const reelDir = path.join(ROOT, slug, "reel");
  let reel: Shot[] = [];
  if (fs.existsSync(reelDir)) {
    const files = fs.readdirSync(reelDir);
    const nums = [...new Set(files.map((f) => f.match(/^desktop-(\d+)\.(webp|png|jpe?g)$/)?.[1]).filter(Boolean) as string[])].sort((a, b) => +a - +b);
    reel = nums.map((n) => {
      const d = files.find((f) => new RegExp(`^desktop-${n}\\.`).test(f));
      const m = files.find((f) => new RegExp(`^mobile-${n}\\.`).test(f));
      const du = d && `/projects/${slug}/reel/${d}`;
      const mu = m && `/projects/${slug}/reel/${m}`;
      return { d: du, dr: DESK_FRAME, m: mu, mr: PHONE_FRAME };
    });
  }
  // As proporções reais vêm depois, de measureReel().
  if (!reel.length) reel = [{ d: desktop, dr: DESK_FRAME, m: mobile, mr: PHONE_FRAME }];

  return {
    slug,
    title: String(raw.title),
    sector: raw.sector as Sector,
    country: String(raw.country),
    city: String(raw.city),
    year: Number(raw.year),
    status,
    kind: String(raw.kind ?? "cliente"),
    order: Number(raw.order ?? 99),
    vitrine: Boolean(raw.vitrine),
    publicado: raw.publicado !== false,
    links,
    theme: (raw.theme as Project["theme"]) ?? { bg: "#0E2A3A", fg: "#F3EEE4", accent: "#F2B705" },
    summary,
    details: raw.details as Project["details"],
    credit: raw.credit as Project["credit"],
    destaques,
    stack: stack as string[],
    ods: ods as number[],
    media: {
      desktop,
      mobile,
      loop: find("loop", ["mp4", "webm"]),
      poster: find("poster", IMG),
    },
    reel,
  };
}

export function getAllProjects(): Project[] {
  if (!fs.existsSync(ROOT)) return [];
  return fs
    .readdirSync(ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
    .map((d) => readProject(d.name))
    .filter((p) => p.publicado || SHOW_HIDDEN)
    .sort((a, b) => a.order - b.order || b.year - a.year);
}

export function getProjects(lang: Locale): LocalizedProject[] {
  return getAllProjects()
    .filter((p) => Boolean(p.summary[lang]))
    .map((p) => ({
      ...p,
      summary: p.summary[lang] as string,
      details: p.details?.[lang] ?? p.details?.pt,
      credit: p.credit?.[lang] ?? p.credit?.pt,
      destaques: p.destaques?.[lang] ?? p.destaques?.pt ?? [],
    }));
}

export function getProject(lang: Locale, slug: string) {
  return getProjects(lang).find((p) => p.slug === slug);
}

/** Números do hero contados a partir do conteúdo, para nunca ficarem desatualizados. */
export function getProof() {
  // Estudos de curso não contam como projeto entregue.
  const all = getAllProjects().filter((p) => p.kind !== "estudo");
  // Canadá (Premier) e Portugal (freelance) não têm página de projeto, mas contam.
  const countries = new Set([...all.map((p) => p.country), "CA", "PT"]);
  return {
    // Total real inclui projetos que não estão no site (Premier, Portugal, acadêmicos).
    projects: Math.max(10, all.length),
    countries: countries.size,
    flags: ["BR", "CA", "US", "PT"].filter((c) => countries.has(c)).map((c) => COUNTRY_FLAGS[c]),
  };
}

export function sectorsWithProjects(projects: LocalizedProject[]) {
  return SECTORS.filter((s) => projects.some((p) => p.sector === s));
}
