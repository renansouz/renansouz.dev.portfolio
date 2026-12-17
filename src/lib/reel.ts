/**
 * Linha do tempo do "vídeo" de cada projeto (vitrine e página do projeto).
 * Tudo em milissegundos, a partir de 0 na abertura. Nada aqui depende do mouse:
 * o relógio só anda, pausa (botão, fora da tela, aba escondida) ou para no fim.
 */

export type Shot = { d?: string; dr: number; m?: string; mr: number };

/** Proporção (altura ÷ largura) das molduras: navegador 16:10 e celular 9:19,5. */
export const DESK_FRAME = 10 / 16;
export const PHONE_FRAME = 19.5 / 9;

/** Velocidade da rolagem: telas por segundo. A mesma em todo projeto, para o ritmo ser igual. */
const SPEED = 0.32;
/** Abertura: título sobe e a barra enche; depois a cortina sobe e mostra a primeira tela. */
export const OPEN_HOLD = 1150;
export const OPEN_END = 1800;
/** Passagem de uma tela para a seguinte (a nova sobe de baixo, como quem desce a página). */
const TRANS = 750;
/** Tela que cabe inteira na moldura: fica parada este tempo, com um zoom bem lento. */
const FLAT_HOLD = 1500;
/** Projeto de uma tela só, que cabe inteira: fica mais tempo, para não passar voando. */
const SINGLE_HOLD = 4200;
/** Tela comprida: espera no topo, desce em velocidade constante, espera no fim. */
const HOLD_TOP = 650;
const HOLD_END = 600;
/** Nenhuma tela comprida passa disto, por mais longa que seja a página. */
const MAX_PAN = 8000;
/** Fechamento: a cor do próximo projeto sobe e cobre a moldura. */
const OUTRO = 650;

export type ShotTiming = {
  /** Início da subida desta tela (a primeira já está no lugar, atrás da abertura). */
  enter: number;
  /** A partir daqui a tela está inteira na moldura. */
  start: number;
  /** A partir daqui a tela seguinte começa a subir por cima. */
  end: number;
  panStart: number;
  panEnd: number;
  /** Quanto a imagem sobe, em % da própria altura (0 = cabe inteira). */
  dPan: number;
  mPan: number;
  flat: boolean;
};

export type Timeline = { shots: ShotTiming[]; outroStart: number; total: number };

/** % da própria altura que a imagem precisa subir para mostrar o fim dentro da moldura. */
const panPct = (ratio: number, frame: number) => (ratio > frame * 1.08 ? (1 - frame / ratio) * 100 : 0);

export function buildTimeline(reel: Shot[]): Timeline {
  const shots: ShotTiming[] = [];
  let t = OPEN_END;
  reel.forEach((s, i) => {
    const enter = i === 0 ? 0 : t;
    const start = i === 0 ? OPEN_END : t + TRANS;
    const dPan = panPct(s.dr, DESK_FRAME);
    const mPan = panPct(s.mr, PHONE_FRAME);
    // Distância em "telas" do computador (ou do celular, se só ele for comprido).
    const screens = dPan ? s.dr / DESK_FRAME - 1 : mPan ? s.mr / PHONE_FRAME - 1 : 0;
    const flat = screens === 0;
    const pan = Math.min(MAX_PAN, (screens / SPEED) * 1000);
    const end = start + (flat ? (reel.length === 1 ? SINGLE_HOLD : FLAT_HOLD) : HOLD_TOP + pan + HOLD_END);
    shots.push({ enter, start, end, panStart: start + HOLD_TOP, panEnd: end - HOLD_END, dPan, mPan, flat });
    t = end;
  });
  return { shots, outroStart: t, total: t + OUTRO };
}

/** Entra e sai devagar (seno): a rolagem nunca dá tranco no começo nem no fim. */
export const easeInOut = (x: number) => 0.5 - Math.cos(Math.PI * x) / 2;
