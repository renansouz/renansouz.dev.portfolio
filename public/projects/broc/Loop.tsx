"use client";

import { type CSSProperties, useEffect, useState } from "react";

// BROC finance: o celular da landing que anota um gasto. Um arquivo só, sem dependências
// além do React, com o CSS em estilos inline. Ocupa 100% do elemento pai (a tela de um
// celular, 9:19,5) e escala pela largura do pai (unidade cqw). Com prefers-reduced-motion
// fica parado na tela final. Todos os dados são fictícios.

const C = {
  bg: "#f6f3ea",
  surface: "#ffffff",
  ink: "#10261a",
  muted: "#4a5a50",
  line: "#ddd6c4",
  primary: "#0a7a3a",
  edge: "#075c2b",
  leaf: "#1b9c52",
  tint: "#e3f1e6",
};

const BEFORE = 328069; // centavos
const NEW = 4890;
const AFTER = BEFORE + NEW;

const brl = (minor: number) =>
  `R$ ${(minor / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const ROWS = [
  { name: "Combustível", sub: "Transporte · Crédito · Léo", minor: 16461 },
  { name: "Streaming", sub: "Lazer · Crédito · Nós", minor: 3990 },
  { name: "Mercado", sub: "Alimentação · Pix · Nós", minor: 39589 },
];

const CATS = ["Alimentação", "Transporte", "Moradia", "Lazer"];

type Step = {
  screen: "form" | "home";
  typed: string;
  cat: boolean;
  pressed: boolean;
  ms: number;
};

const T = ["4", "48", "48,", "48,9", "48,90"];
const base: Step = {
  screen: "form",
  typed: "",
  cat: false,
  pressed: false,
  ms: 0,
};
const STEPS: Step[] = [
  { ...base, ms: 1000 },
  ...T.map((typed) => ({ ...base, typed, ms: 170 })),
  { ...base, typed: "48,90", ms: 600 },
  { ...base, typed: "48,90", cat: true, ms: 700 },
  { ...base, typed: "48,90", cat: true, pressed: true, ms: 220 },
  { ...base, screen: "home", ms: 3000 },
];
const FINAL = STEPS.length - 1;

const q = (n: number) => `${n}cqw`;

const fill: CSSProperties = { position: "absolute", inset: 0 };
const fade = (on: boolean): CSSProperties => ({
  ...fill,
  opacity: on ? 1 : 0,
  // Sai rápido e a outra tela entra depois, para as duas não aparecerem juntas.
  transition: on ? "opacity 300ms ease-out 200ms" : "opacity 180ms ease-in",
  pointerEvents: "none",
});

export default function Loop({ style }: { style?: CSSProperties }) {
  const [i, setI] = useState(FINAL);
  const [total, setTotal] = useState(AFTER);
  const [still, setStill] = useState(true);

  useEffect(() => {
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(quiet);
    if (!quiet) setI(0);
  }, []);

  useEffect(() => {
    if (still) return;
    const id = window.setTimeout(
      () => setI((n) => (n + 1) % STEPS.length),
      STEPS[i].ms,
    );
    return () => window.clearTimeout(id);
  }, [i, still]);

  const s = STEPS[i];

  // O total sobe de um valor ao outro quando a tela inicial aparece.
  useEffect(() => {
    if (still) {
      setTotal(AFTER);
      return;
    }
    if (s.screen !== "home") {
      setTotal(BEFORE);
      return;
    }
    let k = 0;
    const id = window.setInterval(() => {
      k += 1;
      setTotal(Math.round(BEFORE + NEW * Math.min(1, k / 12)));
      if (k >= 12) window.clearInterval(id);
    }, 45);
    return () => window.clearInterval(id);
  }, [s.screen, still]);

  const showNew = s.screen === "home";

  return (
    <div
      role="img"
      aria-label="Tela do BROC: o valor 48,90 é digitado, a categoria Alimentação é escolhida e o gasto aparece na lista do mês."
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        containerType: "inline-size",
        background: C.bg,
        color: C.ink,
        fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        ...style,
      }}
    >
      {/* Tela de lançar */}
      <div
        style={{ ...fade(s.screen === "form"), padding: `${q(10)} ${q(5)} 0` }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: q(5.4),
            fontWeight: 700,
          }}
        >
          <span>Novo gasto</span>
          <span style={{ fontSize: q(3.6), fontWeight: 500, color: C.muted }}>
            Cancelar
          </span>
        </div>
        <div style={{ marginTop: q(6), fontSize: q(3.6), fontWeight: 600 }}>
          Valor
        </div>
        <div
          style={{
            marginTop: q(2),
            border: `${q(0.7)} solid ${C.primary}`,
            borderRadius: q(3),
            background: C.surface,
            padding: `${q(3)} ${q(4)}`,
            fontSize: q(8),
            fontWeight: 700,
            display: "flex",
            gap: q(2),
            alignItems: "baseline",
          }}
        >
          <span style={{ fontSize: q(4.6), color: C.muted }}>R$</span>
          <span style={{ color: s.typed ? C.ink : "#b4b9b4" }}>
            {s.typed || "0,00"}
          </span>
        </div>
        <div style={{ marginTop: q(6), fontSize: q(3.6), fontWeight: 600 }}>
          Categoria
        </div>
        <div
          style={{
            marginTop: q(2),
            display: "flex",
            flexWrap: "wrap",
            gap: q(2.2),
          }}
        >
          {CATS.map((c, k) => {
            const on = k === 0 && s.cat;
            return (
              <span
                key={c}
                style={{
                  border: `${q(0.5)} solid ${on ? C.primary : C.line}`,
                  background: on ? C.primary : C.surface,
                  color: on ? "#fff" : C.ink,
                  borderRadius: q(8),
                  padding: `${q(2.2)} ${q(4)}`,
                  fontSize: q(3.6),
                  fontWeight: 600,
                  transition: "background 200ms, color 200ms",
                }}
              >
                {c}
              </span>
            );
          })}
        </div>
        <div style={{ marginTop: q(6), fontSize: q(3.6), fontWeight: 600 }}>
          Como pagou
        </div>
        <div style={{ marginTop: q(2), display: "flex", gap: q(2.2) }}>
          <span
            style={{
              border: `${q(0.5)} solid ${C.line}`,
              background: C.surface,
              borderRadius: q(8),
              padding: `${q(2.2)} ${q(4)}`,
              fontSize: q(3.6),
              fontWeight: 600,
            }}
          >
            Crédito
          </span>
          <span
            style={{
              background: C.primary,
              color: "#fff",
              borderRadius: q(8),
              padding: `${q(2.2)} ${q(4)}`,
              fontSize: q(3.6),
              fontWeight: 600,
            }}
          >
            Pix
          </span>
        </div>
        <div
          style={{
            position: "absolute",
            left: q(5),
            right: q(5),
            bottom: q(6),
            textAlign: "center",
            background: C.primary,
            color: "#fff",
            borderRadius: q(8),
            borderBottom: `${q(s.pressed ? 0.5 : 1.1)} solid ${C.edge}`,
            transform: s.pressed ? `translateY(${q(0.6)})` : "none",
            padding: `${q(3.6)} 0`,
            fontSize: q(4),
            fontWeight: 700,
            transition: "transform 120ms",
          }}
        >
          Anotar gasto
        </div>
      </div>

      {/* Tela inicial */}
      <div
        style={{ ...fade(s.screen === "home"), padding: `${q(10)} ${q(5)} 0` }}
      >
        <div style={{ fontSize: q(3.6), color: C.muted }}>Casa Demo</div>
        <div style={{ fontSize: q(8), fontWeight: 800, marginTop: q(0.5) }}>
          Oi, Ana.
        </div>
        <div
          style={{
            marginTop: q(4),
            background: C.tint,
            border: `${q(0.5)} solid ${C.line}`,
            borderRadius: q(3),
            padding: `${q(3)} ${q(4)}`,
            fontSize: q(3.6),
            fontWeight: 600,
            opacity: showNew ? 1 : 0,
            transition: "opacity 300ms 200ms",
          }}
        >
          Gasto anotado.
        </div>
        <div
          style={{
            marginTop: q(4),
            background: C.primary,
            color: "#fff",
            borderRadius: q(4),
            borderBottom: `${q(1.1)} solid ${C.edge}`,
            padding: `${q(4)} ${q(5)}`,
          }}
        >
          <div style={{ fontSize: q(3.4), opacity: 0.9 }}>
            Gastos de dezembro
          </div>
          <div style={{ fontSize: q(9), fontWeight: 800, marginTop: q(1) }}>
            {brl(total)}
          </div>
        </div>
        <div
          style={{
            marginTop: q(4),
            background: C.surface,
            border: `${q(0.5)} solid ${C.line}`,
            borderRadius: q(3),
          }}
        >
          {[
            ...(showNew
              ? [{ name: "Alimentação", sub: "Pix · Nós", minor: NEW }]
              : []),
            ...ROWS,
          ].map((r, k) => (
            <div
              key={r.name}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: `${q(3)} ${q(4)}`,
                borderTop: k ? `${q(0.4)} solid ${C.line}` : "none",
                background: k === 0 && showNew ? C.tint : "transparent",
              }}
            >
              <div>
                <div style={{ fontSize: q(4), fontWeight: 700 }}>{r.name}</div>
                <div style={{ fontSize: q(3), color: C.muted }}>{r.sub}</div>
              </div>
              <div style={{ fontSize: q(4), fontWeight: 700 }}>
                {brl(r.minor)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
