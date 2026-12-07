/**
 * notebook-paths.ts
 * Geometria do caderno em uma caixa virtual 100 x 130.
 * Cada traço é uma polilinha reamostrada em pontos igualmente espaçados,
 * usada tanto como alvo das partículas quanto como traço luminoso revelado.
 *
 * Para trocar o desenho (ex.: logo da marca), basta substituir buildNotebookPaths()
 * mantendo o mesmo formato de saída. Ver docs/intro.md.
 */

export type PathKind =
  | "cover"
  | "pages"
  | "ring"
  | "label"
  | "rule"
  | "marker"
  | "pencil"
  | "detail";

export interface NotebookPath {
  id: string;
  kind: PathKind;
  /** Pontos em coordenadas da caixa virtual (0..100, 0..130). */
  pts: [number, number][];
  /** Atraso (ms) depois do início da revelação dos traços. */
  delay: number;
  /** Duração (ms) da revelação do traço. */
  dur: number;
  /** Multiplicador de espessura (1 = linha fina). */
  weight: number;
}

export const NOTEBOOK_BOX = { W: 100, H: 130 };

/** Retângulo arredondado como polilinha fechada. */
function rr(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  seg = 5,
): [number, number][] {
  const p: [number, number][] = [];
  const arc = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + ((Math.PI / 2) * i) / seg;
      p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  arc(x + w - r, y + r, -Math.PI / 2);
  arc(x + w - r, y + h - r, 0);
  arc(x + r, y + h - r, Math.PI / 2);
  arc(x + r, y + r, Math.PI);
  p.push(p[0]);
  return p;
}

/** Elipse fechada (argolas da espiral). */
function ell(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seg = 26,
): [number, number][] {
  const p: [number, number][] = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return p;
}

function line(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): [number, number][] {
  return [
    [x1, y1],
    [x2, y2],
  ];
}

/** Contorno de um lápis apoiado, de (x1,y1) até a ponta em (x2,y2). */
function pencil(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
): [number, number][] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const hw = width / 2;
  const tip = 6.5;
  const band = 4;
  const bx = x2 - ux * tip;
  const by = y2 - uy * tip;
  const ex = x1 + ux * band;
  const ey = y1 + uy * band;
  return [
    [x2, y2],
    [bx + nx * hw, by + ny * hw],
    [ex + nx * hw, ey + ny * hw],
    [x1 + nx * hw, y1 + ny * hw],
    [x1 - nx * hw, y1 - ny * hw],
    [ex - nx * hw, ey - ny * hw],
    [bx - nx * hw, by - ny * hw],
    [x2, y2],
  ];
}

/** Lápis: linha da borracha e emenda da ponta (traços internos). */
function pencilDetails(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
): [number, number][][] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const hw = width / 2;
  const tip = 6.5;
  const band = 4;
  const ex = x1 + ux * band;
  const ey = y1 + uy * band;
  const bx = x2 - ux * tip;
  const by = y2 - uy * tip;
  return [
    // borracha
    [
      [ex + nx * hw, ey + ny * hw],
      [ex - nx * hw, ey - ny * hw],
    ],
    // base da ponta
    [
      [bx + nx * hw, by + ny * hw],
      [bx - nx * hw, by - ny * hw],
    ],
    // gume da ponta
    [
      [bx + nx * hw * 0.45, by + ny * hw * 0.45],
      [x2, y2],
    ],
  ];
}

/**
 * Constrói o caderno completo.
 * Ordem dos delays: páginas → capa → espiral → etiqueta → pautas → marcador → lápis.
 */
export function buildNotebookPaths(): NotebookPath[] {
  const out: NotebookPath[] = [];
  let n = 0;
  const add = (
    kind: PathKind,
    pts: [number, number][],
    delay: number,
    dur: number,
    weight = 1,
  ) => {
    out.push({ id: `${kind}-${n++}`, kind, pts, delay, dur, weight });
  };

  // --- Páginas em camadas (aparecem por baixo, deslocadas à direita/baixo) ---
  add("pages", rr(10, 9, 83, 116, 5), 0, 650, 0.7);
  add("pages", rr(8.5, 7.5, 83, 116, 5), 60, 650, 0.8);
  add("pages", rr(7, 6, 83, 116, 5), 120, 650, 0.9);

  // --- Capa e moldura interna ---
  add("cover", rr(6, 5, 83, 116, 6), 100, 1000, 1.8);
  add("cover", rr(9.5, 8.5, 76, 109, 4), 300, 750, 0.75);

  // --- Lombada ---
  add("cover", line(17, 9.5, 17, 117.5), 360, 550, 0.8);

  // --- Espiral: 11 argolas + haste interna ---
  for (let i = 0; i < 11; i++) {
    const y = 15 + i * 10;
    add("ring", ell(8, y, 4.6, 2.7), 320 + i * 42, 460, 1.25);
    add("ring", line(8, y, 15.5, y), 380 + i * 42, 320, 1.0);
  }

  // --- Etiqueta com título ---
  add("label", rr(31, 23, 45, 27, 2.5), 520, 650, 1.1);
  add("label", line(35.5, 33, 71, 33), 640, 480, 1.35);
  add("label", line(35.5, 40, 60, 40), 700, 440, 0.9);

  // --- Pautas ---
  for (let i = 0; i < 7; i++) {
    const y = 63 + i * 8.2;
    add("rule", line(23, y, 76, y), 760 + i * 48, 520, 0.65);
  }

  // --- Marcador de página ---
  add(
    "marker",
    [
      [73, 6],
      [73, -1],
      [73, 33],
      [70, 29],
      [67, 33],
      [67, -1],
      [67, 6],
    ],
    840,
    600,
    1.2,
  );

  // --- Dobra de canto (canto inferior direito) ---
  add(
    "detail",
    [
      [84.5, 109],
      [74, 119.5],
      [84.5, 119.5],
      [84.5, 109],
    ],
    1000,
    500,
    0.8,
  );

  // --- Lápis apoiado no canto inferior ---
  add("pencil", pencil(44, 128.5, 99, 116.5, 4.4), 900, 800, 1.15);
  pencilDetails(44, 128.5, 99, 116.5, 4.4).forEach((pts, i) => {
    add("pencil", pts, 1050 + i * 60, 380, 0.7);
  });

  return out;
}

/** Reamostra uma polilinha em pontos igualmente espaçados. */
export function resample(
  pts: [number, number][],
  spacing: number,
): [number, number][] {
  if (pts.length < 2) return pts.slice();
  const out: [number, number][] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d < 1e-6) continue;
    for (let t = carry; t < d; t += spacing) {
      out.push([x0 + ((x1 - x0) * t) / d, y0 + ((y1 - y0) * t) / d]);
    }
    carry = carry + Math.ceil((d - carry) / spacing) * spacing - d;
  }
  return out;
}
