"use client";

import { useEffect, useState } from "react";

export const INTRO_EVENT = "rs:intro-done";

export function markIntroDone() {
  document.documentElement.dataset.introDone = "1";
  window.dispatchEvent(new Event(INTRO_EVENT));
}

/** true quando a intro terminou (ou nem existe nesta página). */
export function useIntroDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    const check = () => {
      if (html.dataset.introDone === "1" || !document.getElementById("intro") || html.dataset.intro === "skip") {
        setDone(true);
        return true;
      }
      return false;
    };
    if (check()) return;
    const on = () => setDone(true);
    window.addEventListener(INTRO_EVENT, on);
    return () => window.removeEventListener(INTRO_EVENT, on);
  }, []);
  return done;
}
