import "server-only";
import type { Locale } from "./config";
import pt from "./dictionaries/pt.json";

const dictionaries = {
  pt: () => Promise.resolve(pt),
  en: () => import("./dictionaries/en.json").then((m) => m.default),
  es: () => import("./dictionaries/es.json").then((m) => m.default),
};

export type Dictionary = typeof pt;

export async function getDictionary(lang: Locale): Promise<Dictionary> {
  return dictionaries[lang]();
}
