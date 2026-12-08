export const locales = ["pt", "en", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "pt";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Monta um link interno. O português não leva prefixo na URL. */
export function localePath(lang: Locale, path = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (lang === defaultLocale) return clean;
  return clean === "/" ? `/${lang}` : `/${lang}${clean}`;
}

/** canonical + hreflang de uma página, para o metadata. */
export function alternatesFor(lang: Locale, path = "/") {
  return {
    canonical: localePath(lang, path),
    languages: {
      ...Object.fromEntries(locales.map((x) => [x === "pt" ? "pt-BR" : x, localePath(x, path)])),
      "x-default": localePath(defaultLocale, path),
    },
  };
}

/** Tira o prefixo de idioma de um pathname. */
export function stripLocale(pathname: string) {
  const parts = pathname.split("/");
  if (parts[1] && hasLocale(parts[1])) {
    const rest = "/" + parts.slice(2).join("/");
    return rest === "/" ? "/" : rest.replace(/\/$/, "");
  }
  return pathname || "/";
}
