"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { locales, localePath, stripLocale, type Locale } from "@/i18n/config";
import { whatsappLink } from "@/lib/site";
import { useIntroDone } from "@/lib/intro";
import { SoundToggle } from "./sound-provider";
import { ChatIcon } from "./chat-icon";

type Labels = {
  projects: string;
  services: string;
  process: string;
  about: string;
  talk: string;
  menu: string;
  close: string;
  soundOn: string;
  soundOff: string;
};

export function Header({ lang, t, waMessage }: { lang: Locale; t: Labels; waMessage: string }) {
  const pathname = usePathname() || "/";
  const rest = stripLocale(pathname);
  const home = localePath(lang, "/");
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const ready = useIntroDone();
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setCompact(v > 40));

  const links = [
    { href: `${home === "/" ? "" : home}/#projetos`, label: t.projects },
    { href: `${home === "/" ? "" : home}/#servicos`, label: t.services },
    { href: `${home === "/" ? "" : home}/#como-funciona`, label: t.process },
    { href: `${home === "/" ? "" : home}/#sobre`, label: t.about },
  ];

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-5 sm:pt-4"
      initial={{ y: -90, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : { y: -90, opacity: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
    >
      <div
        className={`flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-sand/80 pl-2 pr-2 backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
          compact ? "max-w-[980px] py-1.5 shadow-[0_10px_40px_-20px_rgba(14,42,58,.45)]" : "max-w-[1400px] py-2"
        }`}
      >
        <Link href={home} className="flex items-center gap-2.5 rounded-xl px-1.5 py-1" aria-label="Renan Souza">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ocean font-display text-[13px] font-bold tracking-tight text-sand">
            RS
          </span>
          <span className="font-display text-[15px] font-semibold tracking-tight">Renan Souza</span>
        </Link>

        <nav className="hidden items-center gap-1 text-[13px] font-medium lg:flex" aria-label="Principal">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="rounded-full px-3 py-2 text-ocean/75 transition-colors hover:bg-ocean/6 hover:text-ocean">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <div className="hidden items-center rounded-full border border-line p-0.5 text-[11px] font-semibold sm:flex">
            {locales.map((l) => (
              <Link
                key={l}
                href={localePath(l, rest)}
                hrefLang={l}
                aria-current={l === lang ? "true" : undefined}
                className={`rounded-full px-2.5 py-1 uppercase transition-colors ${l === lang ? "bg-ocean text-sand" : "text-ocean/60 hover:text-ocean"}`}
              >
                {l}
              </Link>
            ))}
          </div>
          <SoundToggle labelOn={t.soundOn} labelOff={t.soundOff} />
          <a
            href={whatsappLink(waMessage)}
            target="_blank"
            rel="noopener"
            className="group flex items-center gap-2 rounded-xl bg-ocean px-3.5 py-2.5 text-[13px] font-semibold text-sand transition-transform hover:-translate-y-px"
          >
            <ChatIcon />
            <span className="hidden sm:inline">{t.talk}</span>
          </a>
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-xl lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t.close : t.menu}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-[2px] w-5 rounded bg-ocean transition-all ${open ? "top-[5px] rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[2px] w-5 rounded bg-ocean transition-all ${open ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute inset-x-3 top-[72px] rounded-2xl border border-line bg-sand p-3 shadow-2xl lg:hidden"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 font-display text-2xl font-semibold">
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2 px-3 pb-2 text-xs font-semibold">
              {locales.map((l) => (
                <Link key={l} href={localePath(l, rest)} onClick={() => setOpen(false)} className={`rounded-full px-3 py-1.5 uppercase ${l === lang ? "bg-ocean text-sand" : "border border-line"}`}>
                  {l}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
