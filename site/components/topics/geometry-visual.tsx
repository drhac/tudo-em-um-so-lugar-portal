"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Play, RotateCcw, Sparkles } from "lucide-react";

import { Solid3D } from "./solid-3d";

type GeometryVisualProps = { slug: string; className?: string };

type Metric = { label: string; value: string; tone?: "sky" | "emerald" | "violet" | "amber" };

type Spec = {
  title: string;
  hint: string;
  label: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  presets?: { label: string; value: number }[];
  formula: (x: number, sub?: string) => string;
  metrics: (x: number, sub?: string) => Metric[];
};

const TONE_CLASS: Record<NonNullable<Metric["tone"]>, string> = {
  sky: "text-[#BAE6FD] border-exatas/30 bg-exatas/10",
  emerald: "text-[#A7F3D0] border-naturezas/30 bg-naturezas/10",
  violet: "text-[#C4B5FD] border-humanas/30 bg-humanas/10",
  amber: "text-[#FDE68A] border-outros/30 bg-outros/10",
};

const specs: Record<string, Spec> = {
  "angulos-e-retas": {
    title: "Ângulos em retas paralelas",
    hint: "A transversal corta duas paralelas: ângulos correspondentes são congruentes e adjacentes somam 180°.",
    label: "Ângulo agudo α",
    unit: "°",
    min: 20,
    max: 80,
    step: 1,
    defaultValue: 50,
    presets: [
      { label: "30°", value: 30 },
      { label: "45°", value: 45 },
      { label: "60°", value: 60 },
      { label: "75°", value: 75 },
    ],
    formula: (x) => `Correspondentes: α = ${x}° · Suplementar: β = 180° − ${x}° = ${180 - x}°`,
    metrics: (x) => [
      { label: "Agudo (α)", value: `${x}°`, tone: "sky" },
      { label: "Obtuso (β)", value: `${180 - x}°`, tone: "amber" },
      { label: "Soma α + β", value: "180°", tone: "emerald" },
    ],
  },
  triangulos: {
    title: "Soma dos ângulos internos",
    hint: "Com B = 60° fixo e A variável, observe como o ângulo C se ajusta para manter A + B + C = 180°.",
    label: "Ângulo A",
    unit: "°",
    min: 25,
    max: 95,
    step: 1,
    defaultValue: 55,
    presets: [
      { label: "30° (retângulo)", value: 30 },
      { label: "60° (equilátero)", value: 60 },
      { label: "90° (retângulo)", value: 90 },
    ],
    formula: (x) => {
      const c = 120 - x;
      const maxA = Math.max(x, 60, c);
      const tipo = maxA === 90 ? "Retângulo" : maxA > 90 ? "Obtusângulo" : "Acutângulo";
      return `A + B + C = ${x}° + 60° + ${c}° = 180° · Classificação: ${tipo}`;
    },
    metrics: (x) => {
      const c = 120 - x;
      return [
        { label: "Ângulo A", value: `${x}°`, tone: "sky" },
        { label: "Ângulo B", value: "60°", tone: "violet" },
        { label: "Ângulo C", value: `${c}°`, tone: "emerald" },
      ];
    },
  },
  quadrilateros: {
    title: "Retângulo: área, perímetro e diagonal",
    hint: "Lados opostos congruentes e ângulos internos de 90°. Veja a malha de unidades de área e a diagonal.",
    label: "Base b",
    unit: " u",
    min: 3,
    max: 9,
    step: 1,
    defaultValue: 6,
    presets: [
      { label: "3 × 4", value: 3 },
      { label: "4 × 4 (quadrado)", value: 4 },
      { label: "6 × 4", value: 6 },
      { label: "8 × 4", value: 8 },
    ],
    formula: (x) =>
      `A = ${x} × 4 = ${x * 4} u² · P = 2(${x} + 4) = ${2 * (x + 4)} u · d = √(${x}² + 4²) ≈ ${Math.hypot(x, 4).toFixed(2)} u`,
    metrics: (x) => [
      { label: "Área", value: `${x * 4} u²`, tone: "sky" },
      { label: "Perímetro", value: `${2 * (x + 4)} u`, tone: "emerald" },
      { label: "Diagonal", value: `${Math.hypot(x, 4).toFixed(2)} u`, tone: "amber" },
    ],
  },
  "circunferencia-e-circulo": {
    title: "Raio, diâmetro, comprimento e área",
    hint: "Enquanto o comprimento cresce linearmente com r, a área cresce com r².",
    label: "Raio r",
    unit: " u",
    min: 2,
    max: 7,
    step: 0.5,
    defaultValue: 4,
    presets: [
      { label: "r = 2", value: 2 },
      { label: "r = 4", value: 4 },
      { label: "r = 6", value: 6 },
    ],
    formula: (x) =>
      `d = ${2 * x} · C = 2πr = ${(2 * x).toFixed(1).replace(/\.0$/, "")}π ≈ ${(2 * Math.PI * x).toFixed(2)} · A = πr² = ${(x * x).toFixed(2).replace(/\.00$/, "")}π`,
    metrics: (x) => [
      { label: "Diâmetro", value: `${2 * x} u`, tone: "violet" },
      { label: "Comprimento", value: `${(2 * Math.PI * x).toFixed(1)} u`, tone: "sky" },
      { label: "Área", value: `${(Math.PI * x * x).toFixed(1)} u²`, tone: "emerald" },
    ],
  },
  "areas-e-perimetros": {
    title: "Superfície (malha) × Contorno",
    hint: "Cada quadradinho interno mede 1 u²; o contorno luminoso mede o perímetro total.",
    label: "Largura b",
    unit: " u",
    min: 2,
    max: 9,
    step: 1,
    defaultValue: 6,
    presets: [
      { label: "2 × 4", value: 2 },
      { label: "4 × 4", value: 4 },
      { label: "7 × 4", value: 7 },
    ],
    formula: (x) => `A = b·h = ${x} × 4 = ${x * 4} u² · P = 2(b + h) = ${2 * (x + 4)} u`,
    metrics: (x) => [
      { label: "Área (A)", value: `${x * 4} u²`, tone: "sky" },
      { label: "Perímetro (P)", value: `${2 * (x + 4)} u`, tone: "emerald" },
      { label: "Razão A/P", value: `${((x * 4) / (2 * (x + 4))).toFixed(2)}`, tone: "amber" },
    ],
  },
  "semelhanca-e-teorema-de-tales": {
    title: "Semelhança e razão de escala k",
    hint: "Se os lados crescem na razão k:1, os perímetros seguem k:1 e as áreas crescem na razão k²:1.",
    label: "Razão k",
    unit: "×",
    min: 1.5,
    max: 4,
    step: 0.5,
    defaultValue: 2.5,
    presets: [
      { label: "k = 1.5", value: 1.5 },
      { label: "k = 2", value: 2 },
      { label: "k = 3", value: 3 },
      { label: "k = 4", value: 4 },
    ],
    formula: (x) => `Razão linear: ${x}:1 · Razão entre áreas: k² = ${(x * x).toFixed(2).replace(/\.00$/, "")}:1`,
    metrics: (x) => [
      { label: "Lados", value: `${x}:1`, tone: "sky" },
      { label: "Perímetros", value: `${x}:1`, tone: "violet" },
      { label: "Áreas (k²)", value: `${(x * x).toFixed(2).replace(/\.00$/, "")}:1`, tone: "amber" },
    ],
  },
  "relacoes-metricas-e-pitagoras": {
    title: "Teorema de Pitágoras visual",
    hint: "A soma das áreas dos quadrados sobre os catetos (3² + b²) equivale exatamente ao quadrado sobre a hipotenusa (c²).",
    label: "Cateto b",
    unit: " u",
    min: 3,
    max: 7,
    step: 0.5,
    defaultValue: 4,
    presets: [
      { label: "3-4-5 (clássico)", value: 4 },
      { label: "b = 5", value: 5 },
      { label: "b = 6", value: 6 },
    ],
    formula: (x) =>
      `3² + ${x}² = 9 + ${(x * x).toFixed(2).replace(/\.00$/, "")} = ${(9 + x * x).toFixed(2).replace(/\.00$/, "")} ⇒ c = ${Math.hypot(3, x).toFixed(2)}`,
    metrics: (x) => [
      { label: "Cateto a²", value: "9", tone: "violet" },
      { label: "Cateto b²", value: `${(x * x).toFixed(1).replace(/\.0$/, "")}`, tone: "emerald" },
      { label: "Hipotenusa c", value: `${Math.hypot(3, x).toFixed(2)}`, tone: "sky" },
    ],
  },
  "razoes-trigonometricas": {
    title: "Seno, cosseno e tangente no triângulo",
    hint: "Compare em tempo real os lados colorido por função: oposto (verde), adjacente (violeta) e hipotenusa (azul).",
    label: "Ângulo θ",
    unit: "°",
    min: 15,
    max: 75,
    step: 1,
    defaultValue: 35,
    presets: [
      { label: "30°", value: 30 },
      { label: "45°", value: 45 },
      { label: "60°", value: 60 },
    ],
    formula: (x) => {
      const r = (x * Math.PI) / 180;
      return `sen ${x}° ≈ ${Math.sin(r).toFixed(3)} · cos ${x}° ≈ ${Math.cos(r).toFixed(3)} · tg ${x}° ≈ ${Math.tan(r).toFixed(3)}`;
    },
    metrics: (x) => {
      const r = (x * Math.PI) / 180;
      return [
        { label: "sen θ (op/hip)", value: Math.sin(r).toFixed(3), tone: "emerald" },
        { label: "cos θ (adj/hip)", value: Math.cos(r).toFixed(3), tone: "violet" },
        { label: "tg θ (op/adj)", value: Math.tan(r).toFixed(3), tone: "amber" },
      ];
    },
  },
  "ciclo-trigonometrico": {
    title: "Ciclo trigonométrico interativo",
    hint: "No círculo unitário (r = 1), a projeção no eixo X dá cos θ e a projeção no eixo Y dá sen θ, com os sinais de cada quadrante.",
    label: "Ângulo θ",
    unit: "°",
    min: 0,
    max: 360,
    step: 5,
    defaultValue: 45,
    presets: [
      { label: "30°", value: 30 },
      { label: "90°", value: 90 },
      { label: "135°", value: 135 },
      { label: "210°", value: 210 },
      { label: "315°", value: 315 },
    ],
    formula: (x) => {
      const r = (x * Math.PI) / 180;
      const q = x % 360 === 0 || x % 90 === 0 ? "Eixo" : x < 90 ? "1º Q" : x < 180 ? "2º Q" : x < 270 ? "3º Q" : "4º Q";
      return `P(${x}°) = (${Math.cos(r).toFixed(2)}, ${Math.sin(r).toFixed(2)}) · Posição: ${q}`;
    },
    metrics: (x) => {
      const r = (x * Math.PI) / 180;
      return [
        { label: "cos θ (eixo X)", value: Math.cos(r).toFixed(3), tone: "violet" },
        { label: "sen θ (eixo Y)", value: Math.sin(r).toFixed(3), tone: "emerald" },
        { label: "sen² + cos²", value: "1.000", tone: "sky" },
      ];
    },
  },
  "identidades-e-equacoes": {
    title: "Identidade fundamental: sen²θ + cos²θ = 1",
    hint: "Para qualquer ângulo θ no círculo unitário, o triângulo retângulo das projeções satisfaz Pitágoras com hipotenusa 1.",
    label: "Ângulo θ",
    unit: "°",
    min: 0,
    max: 360,
    step: 5,
    defaultValue: 60,
    presets: [
      { label: "30°", value: 30 },
      { label: "45°", value: 45 },
      { label: "60°", value: 60 },
      { label: "120°", value: 120 },
    ],
    formula: (x) => {
      const r = (x * Math.PI) / 180;
      const s2 = Math.sin(r) ** 2;
      const c2 = Math.cos(r) ** 2;
      return `sen²(${x}°) + cos²(${x}°) = ${s2.toFixed(3)} + ${c2.toFixed(3)} = 1.000`;
    },
    metrics: (x) => {
      const r = (x * Math.PI) / 180;
      return [
        { label: "sen² θ", value: (Math.sin(r) ** 2).toFixed(3), tone: "emerald" },
        { label: "cos² θ", value: (Math.cos(r) ** 2).toFixed(3), tone: "violet" },
        { label: "Soma", value: "1.000", tone: "sky" },
      ];
    },
  },
  "lei-dos-senos-e-cossenos": {
    title: "Lei dos cossenos em movimento",
    hint: "Com lados a = 5 e b = 6 fixos, observe como o lado oposto c cresce quando o ângulo θ passa de agudo a obtuso.",
    label: "Ângulo θ",
    unit: "°",
    min: 25,
    max: 150,
    step: 1,
    defaultValue: 60,
    presets: [
      { label: "60° (agudo)", value: 60 },
      { label: "90° (Pitágoras)", value: 90 },
      { label: "120° (obtuso)", value: 120 },
    ],
    formula: (x) => {
      const c = Math.sqrt(61 - 60 * Math.cos((x * Math.PI) / 180));
      return `c² = 5² + 6² − 2·5·6·cos(${x}°) ⇒ c ≈ ${c.toFixed(2)} u`;
    },
    metrics: (x) => {
      const r = (x * Math.PI) / 180;
      const c = Math.sqrt(61 - 60 * Math.cos(r));
      const area = 0.5 * 5 * 6 * Math.sin(r);
      return [
        { label: "Lado c", value: `${c.toFixed(2)} u`, tone: "sky" },
        { label: "cos θ", value: Math.cos(r).toFixed(2), tone: "violet" },
        { label: "Área (½ab·senθ)", value: `${area.toFixed(1)} u²`, tone: "emerald" },
      ];
    },
  },
  "prismas-e-piramides": {
    title: "Estúdio 3D: Poliedros, Planificação & Corte",
    hint: "Arraste para orbitar em WebGL, use Corte 3D para fatiar o sólido ao vivo, Planificar para abrir as faces e Volume para ver a razão exata de 1/3.",
    label: "Aresta da base s",
    unit: " u",
    min: 2,
    max: 7,
    step: 0.5,
    defaultValue: 4,
    presets: [
      { label: "s = 2", value: 2 },
      { label: "s = 4", value: 4 },
      { label: "s = 6", value: 6 },
    ],
    formula: (x, sub) => {
      if (sub === "Cubo") {
        return `V = s³ = ${x}³ = ${(x ** 3).toFixed(1).replace(/\.0$/, "")} u³ · A_total = 6s² = ${(6 * x * x).toFixed(1).replace(/\.0$/, "")} u² · D = s√3 ≈ ${(x * Math.sqrt(3)).toFixed(2)} u`;
      }
      if (sub === "Prisma Tri.") {
        const ab = (Math.sqrt(3) / 4) * x * x;
        return `A_base = (s²√3)/4 ≈ ${ab.toFixed(2)} u² · V = A_base · h ≈ ${(ab * 4).toFixed(2)} u³`;
      }
      if (sub === "Pirâmide") {
        return `V = (A_base · h) / 3 = (${x}² × 4) / 3 ≈ ${((x * x * 4) / 3).toFixed(2)} u³ (1/3 do prisma equivalente)`;
      }
      if (sub === "Octaedro") {
        return `V = (s³√2)/3 ≈ ${((x ** 3 * Math.SQRT2) / 3).toFixed(2)} u³ · A_total = 2√3·s² ≈ ${(2 * Math.sqrt(3) * x * x).toFixed(1)} u²`;
      }
      if (sub === "Comparar 1/3") {
        const vp = x * x * 4;
        return `V_prisma = ${vp.toFixed(1).replace(/\.0$/, "")} u³ · V_pirâmide = ${(vp / 3).toFixed(2)} u³ → cabem exatamente 3 pirâmides no prisma!`;
      }
      return `V = s² · h = ${x}² × 4 = ${(x * x * 4).toFixed(1).replace(/\.0$/, "")} u³ · A_total = 2s² + 4sh = ${(2 * x * x + 16 * x).toFixed(1).replace(/\.0$/, "")} u²`;
    },
    metrics: (x, sub) => {
      if (sub === "Cubo") {
        return [
          { label: "Área total", value: `${(6 * x * x).toFixed(1).replace(/\.0$/, "")} u²`, tone: "emerald" },
          { label: "Diagonal D", value: `${(x * Math.sqrt(3)).toFixed(2)} u`, tone: "amber" },
          { label: "Volume s³", value: `${(x ** 3).toFixed(1).replace(/\.0$/, "")} u³`, tone: "sky" },
        ];
      }
      if (sub === "Prisma Tri.") {
        const ab = (Math.sqrt(3) / 4) * x * x;
        return [
          { label: "Base (Ab)", value: `${ab.toFixed(1)} u²`, tone: "emerald" },
          { label: "Altura h", value: "4 u", tone: "amber" },
          { label: "Volume", value: `${(ab * 4).toFixed(1)} u³`, tone: "sky" },
        ];
      }
      if (sub === "Octaedro") {
        return [
          { label: "Faces", value: "8 triâng.", tone: "emerald" },
          { label: "Área total", value: `${(2 * Math.sqrt(3) * x * x).toFixed(1)} u²`, tone: "amber" },
          { label: "Volume", value: `${((x ** 3 * Math.SQRT2) / 3).toFixed(1)} u³`, tone: "sky" },
        ];
      }
      if (sub === "Comparar 1/3") {
        const vp = x * x * 4;
        return [
          { label: "V (Prisma)", value: `${vp.toFixed(1).replace(/\.0$/, "")} u³`, tone: "sky" },
          { label: "V (Pirâmide)", value: `${(vp / 3).toFixed(1)} u³`, tone: "emerald" },
          { label: "Razão", value: "1 : 3", tone: "amber" },
        ];
      }
      const ab = x * x;
      const v = sub === "Pirâmide" ? (ab * 4) / 3 : ab * 4;
      return [
        { label: "Base (Ab)", value: `${ab.toFixed(1).replace(/\.0$/, "")} u²`, tone: "emerald" },
        { label: "Altura h", value: "4 u", tone: "amber" },
        { label: "Volume", value: `${v.toFixed(2).replace(/\.00$/, "")} u³`, tone: "sky" },
      ];
    },
  },
  "cilindros-cones-e-esferas": {
    title: "Estúdio 3D: Sólidos de Revolução",
    hint: "Proporção clássica de Arquimedes (h = 2r): V_cone : V_esfera : V_cilindro = 1 : 2 : 3. Teste Corte 3D, Explodir e Volume líquido!",
    label: "Raio r",
    unit: " u",
    min: 2,
    max: 6,
    step: 0.5,
    defaultValue: 3.5,
    presets: [
      { label: "r = 2", value: 2 },
      { label: "r = 3.5", value: 3.5 },
      { label: "r = 5", value: 5 },
    ],
    formula: (x, sub) =>
      sub === "Cone"
        ? `V = πr²h / 3 = ${((2 * x ** 3) / 3).toFixed(2)}π u³ (h = 2r = ${2 * x})`
        : sub === "Esfera"
          ? `V = 4πr³ / 3 = ${((4 * x ** 3) / 3).toFixed(2)}π u³ · A = 4πr² = ${(4 * x * x).toFixed(1).replace(/\.0$/, "")}π`
          : sub === "Tronco"
            ? `V = (πh/3)(R² + Rr + r²) ≈ ${(((2 * x) / 3) * (x * x + x * (0.52 * x) + (0.52 * x) ** 2)).toFixed(2)}π u³ (r = 0,52R)`
            : `V = πr²h = ${(2 * x ** 3).toFixed(1).replace(/\.0$/, "")}π u³ (h = 2r = ${2 * x})`,
    metrics: (x, sub) => {
      const vPi =
        sub === "Cone"
          ? (2 * x ** 3) / 3
          : sub === "Esfera"
            ? (4 * x ** 3) / 3
            : sub === "Tronco"
              ? ((2 * x) / 3) * (x * x + x * (0.52 * x) + (0.52 * x) ** 2)
              : 2 * x ** 3;
      const ratio =
        sub === "Cone"
          ? "1/3 do cil."
          : sub === "Esfera"
            ? "2/3 do cil."
            : sub === "Tronco"
              ? "r = 0,52R"
              : "Referência (3/3)";
      return [
        { label: "Raio r", value: `${x} u`, tone: "emerald" },
        { label: "Volume", value: `${vPi.toFixed(1)}π u³`, tone: "sky" },
        { label: "Relação", value: ratio, tone: "amber" },
      ];
    },
  },
  "ponto-reta-e-plano": {
    title: "Projeção ortogonal e distância ponto-plano",
    hint: "A menor distância de P até o plano α é sempre o segmento perpendicular PP′ (formando 90° com o plano).",
    label: "Distância d",
    unit: " u",
    min: 1,
    max: 8,
    step: 0.5,
    defaultValue: 5,
    presets: [
      { label: "d = 2", value: 2 },
      { label: "d = 5", value: 5 },
      { label: "d = 8", value: 8 },
    ],
    formula: (x) => `d(P, α) = |PP′| = ${x} u · PP′ ⊥ α (ângulo de 90° na projeção P′)`,
    metrics: (x) => [
      { label: "Distância d", value: `${x} u`, tone: "sky" },
      { label: "Ângulo c/ α", value: "90°", tone: "amber" },
      { label: "Projeção", value: "Ponto P′", tone: "emerald" },
    ],
  },
  "geometria-analitica": {
    title: "Distância e inclinação no plano cartesiano",
    hint: "Os deslocamentos Δx e Δy formam um triângulo retângulo entre A(0,0) e B(x,3).",
    label: "Abscissa x de B",
    unit: "",
    min: 1,
    max: 8,
    step: 0.5,
    defaultValue: 4,
    presets: [
      { label: "B(3, 3)", value: 3 },
      { label: "B(4, 3) · d=5", value: 4 },
      { label: "B(6, 3)", value: 6 },
    ],
    formula: (x) =>
      `d(A,B) = √(${x}² + 3²) = ${Math.hypot(x, 3).toFixed(2)} · Ponto médio M(${(x / 2).toFixed(1)}, 1.5) · m = ${(3 / x).toFixed(2)}`,
    metrics: (x) => [
      { label: "Distância d", value: Math.hypot(x, 3).toFixed(2), tone: "sky" },
      { label: "Coef. angular m", value: (3 / x).toFixed(2), tone: "amber" },
      { label: "Ponto médio", value: `(${(x / 2).toFixed(1)}, 1.5)`, tone: "emerald" },
    ],
  },
  "circunferencia-e-conicas": {
    title: "Cônicas no plano cartesiano",
    hint: "Alterne entre Circunferência, Elipse (com focos F₁ e F₂), Parábola (foco + diretriz) e Hipérbole (com assíntotas).",
    label: "Parâmetro principal",
    unit: "",
    min: 2,
    max: 6,
    step: 0.5,
    defaultValue: 4,
    presets: [
      { label: "2", value: 2 },
      { label: "4", value: 4 },
      { label: "6", value: 6 },
    ],
    formula: (x, sub) => {
      if (sub === "Elipse") {
        const c = Math.sqrt(Math.max(0, 49 - x * x));
        return `x²/49 + y²/${(x * x).toFixed(1).replace(/\.0$/, "")} = 1 · Focos F(±${c.toFixed(2)}, 0) · e = ${(c / 7).toFixed(2)}`;
      }
      if (sub === "Parábola") return `y² = 4px = ${(4 * x).toFixed(1).replace(/\.0$/, "")}x · Foco F(${x}, 0) · Diretriz x = −${x}`;
      if (sub === "Hipérbole") {
        const c = Math.hypot(x, 5);
        return `x²/${(x * x).toFixed(1).replace(/\.0$/, "")} − y²/25 = 1 · Assíntotas y = ±(5/${x})x · c ≈ ${c.toFixed(2)}`;
      }
      return `x² + y² = ${(x * x).toFixed(1).replace(/\.0$/, "")} · Centro O(0, 0) · Raio r = ${x}`;
    },
    metrics: (x, sub) => {
      if (sub === "Elipse") {
        const c = Math.sqrt(Math.max(0, 49 - x * x));
        return [
          { label: "Semi-eixos", value: `a=7, b=${x}`, tone: "sky" },
          { label: "Dist. focal c", value: c.toFixed(2), tone: "amber" },
          { label: "Excentricidade", value: (c / 7).toFixed(2), tone: "emerald" },
        ];
      }
      if (sub === "Parábola") {
        return [
          { label: "Vértice V", value: "(0, 0)", tone: "sky" },
          { label: "Foco F", value: `(${x}, 0)`, tone: "amber" },
          { label: "Diretriz", value: `x = −${x}`, tone: "violet" },
        ];
      }
      if (sub === "Hipérbole") {
        const c = Math.hypot(x, 5);
        return [
          { label: "Vértices", value: `(±${x}, 0)`, tone: "sky" },
          { label: "Dist. focal c", value: c.toFixed(2), tone: "amber" },
          { label: "Excentricidade", value: (c / x).toFixed(2), tone: "emerald" },
        ];
      }
      return [
        { label: "Centro", value: "(0, 0)", tone: "violet" },
        { label: "Raio r", value: `${x}`, tone: "sky" },
        { label: "r²", value: `${(x * x).toFixed(1).replace(/\.0$/, "")}`, tone: "emerald" },
      ];
    },
  },
  vetores: {
    title: "Soma vetorial (regra do paralelogramo)",
    hint: "Combine u = (x, 0) em violeta e v = (0, 3) em verde para obter a resultante u + v = (x, 3) em azul.",
    label: "Componente uₓ",
    unit: "",
    min: 1,
    max: 8,
    step: 0.5,
    defaultValue: 4,
    presets: [
      { label: "uₓ = 3", value: 3 },
      { label: "uₓ = 4 (|R|=5)", value: 4 },
      { label: "uₓ = 6", value: 6 },
    ],
    formula: (x) =>
      `u + v = (${x}, 3) · Módulo |u + v| = √(${x}² + 3²) = ${Math.hypot(x, 3).toFixed(2)} · θ = ${((Math.atan2(3, x) * 180) / Math.PI).toFixed(1)}°`,
    metrics: (x) => [
      { label: "Resultante", value: `(${x}, 3)`, tone: "sky" },
      { label: "Módulo |u+v|", value: Math.hypot(x, 3).toFixed(2), tone: "emerald" },
      { label: "Direção θ", value: `${((Math.atan2(3, x) * 180) / Math.PI).toFixed(1)}°`, tone: "amber" },
    ],
  },
};

const slugs = Object.keys(specs);

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];
}

function sectorPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  const sweep = endDeg - startDeg;
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const dir = sweep >= 0 ? 0 : 1;
  return `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} ${dir} ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
}

function arcOnlyPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  const sweep = endDeg - startDeg;
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const dir = sweep >= 0 ? 0 : 1;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} ${dir} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function Figure({
  slug,
  n,
  conic,
  uid,
}: {
  slug: string;
  n: number;
  conic?: string;
  uid: string;
}) {
  const sky = "#38BDF8";
  const emerald = "#34D399";
  const violet = "#A78BFA";
  const amber = "#FBBF24";

  const vertex = (x: number, y: number, label?: string, dx = 8, dy = -8, color = sky) => (
    <g>
      <circle cx={x} cy={y} r="7" fill={color} opacity="0.18" />
      <circle cx={x} cy={y} r="3.6" fill={color} stroke="#090C12" strokeWidth="1.6" />
      {label ? (
        <text x={x + dx} y={y + dy} className="geo-label" fill="#F2F4F8">
          {label}
        </text>
      ) : null}
    </g>
  );

  let graphic: ReactNode;

  if (slug === "angulos-e-retas") {
    const a = (n * Math.PI) / 180;
    const yTop = 76;
    const yBot = 166;
    const cy = (yTop + yBot) / 2;
    const cx = 180;
    const dxHalf = (yBot - yTop) / (2 * Math.tan(a));
    const ixTop = cx + dxHalf;
    const ixBot = cx - dxHalf;
    const x1 = cx - 108 / Math.tan(a);
    const x2 = cx + 108 / Math.tan(a);

    graphic = (
      <g>
        {/* Paralelas r e s */}
        <line x1="28" y1={yTop} x2="332" y2={yTop} stroke={sky} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="28" y1={yBot} x2="332" y2={yBot} stroke={sky} strokeWidth="2.4" strokeLinecap="round" />
        <text x="34" y={yTop - 10} className="geo-muted">r ∥ s</text>
        <text x="34" y={yBot - 10} className="geo-muted">s</text>

        {/* Setores angulares coloridos (agudos em azul, obtuso em âmbar) */}
        <path d={sectorPath(ixTop, yTop, 28, 0, n)} fill="rgba(56,189,248,0.24)" stroke={sky} strokeWidth="1.4" />
        <path d={sectorPath(ixBot, yBot, 28, 0, n)} fill="rgba(56,189,248,0.24)" stroke={sky} strokeWidth="1.4" />
        <path d={sectorPath(ixTop, yTop, 24, n, 180)} fill="rgba(251,191,36,0.18)" stroke={amber} strokeWidth="1.3" />

        {/* Transversal */}
        <line x1={x1} y1={cy + 108} x2={x2} y2={cy - 108} stroke="#F2F4F8" strokeWidth="2.4" strokeLinecap="round" />

        {vertex(ixTop, yTop, undefined, 0, 0, sky)}
        {vertex(ixBot, yBot, undefined, 0, 0, sky)}

        <text x={ixTop + 34} y={yTop - 8} className="geo-label" fill="#BAE6FD">{n}°</text>
        <text x={ixBot + 34} y={yBot - 8} className="geo-label" fill="#BAE6FD">{n}°</text>
        <text x={ixTop - 48} y={yTop - 14} className="geo-label" fill="#FDE68A">{180 - n}°</text>
      </g>
    );
  } else if (slug === "triangulos") {
    const A = (n * Math.PI) / 180;
    const B = (60 * Math.PI) / 180;
    const ax = 76;
    const bx = 284;
    const by = 196;
    const tanA = Math.tan(A);
    const tanB = Math.tan(B);
    const rawCx = (bx * tanB + ax * tanA) / (tanA + tanB);
    const rawCy = by - (rawCx - ax) * tanA;
    // Clamp suave para vértice C nunca sair da área visível
    const minCy = 36;
    const scaleY = rawCy < minCy ? (by - minCy) / (by - rawCy) : 1;
    const cx = ax + (rawCx - ax) * scaleY;
    const cy = by - (by - rawCy) * scaleY;
    const cDeg = 120 - n;
    const angCA = (Math.atan2(by - cy, ax - cx) * 180) / Math.PI;
    const angCB = (Math.atan2(by - cy, bx - cx) * 180) / Math.PI;

    graphic = (
      <g>
        <polygon
          points={`${ax},${by} ${bx},${by} ${cx.toFixed(1)},${cy.toFixed(1)}`}
          fill={`url(#${uid}-fill)`}
          stroke={sky}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d={sectorPath(ax, by, 26, 0, n)} fill="rgba(56,189,248,0.26)" stroke={sky} strokeWidth="1.4" />
        <path d={sectorPath(bx, by, 26, 120, 180)} fill="rgba(167,139,250,0.24)" stroke={violet} strokeWidth="1.4" />
        <path
          d={sectorPath(cx, cy, 24, -angCB, -angCA)}
          fill="rgba(52,211,153,0.24)"
          stroke={emerald}
          strokeWidth="1.4"
        />

        {vertex(ax, by, `A = ${n}°`, -22, 22, sky)}
        {vertex(bx, by, "B = 60°", -24, 22, violet)}
        {vertex(cx, cy, `C = ${cDeg}°`, -22, -12, emerald)}
      </g>
    );
  } else if (slug === "quadrilateros" || slug === "areas-e-perimetros") {
    const unit = 28;
    const w = n * unit;
    const h = 4 * unit;
    const ox = (360 - w) / 2;
    const oy = (225 - h) / 2 + 8;

    const cells: ReactNode[] = [];
    for (let c = 1; c < n; c++) {
      cells.push(
        <line
          key={`vc-${c}`}
          x1={ox + c * unit}
          y1={oy}
          x2={ox + c * unit}
          y2={oy + h}
          stroke="rgba(56,189,248,0.22)"
          strokeWidth="1"
        />,
      );
    }
    for (let r = 1; r < 4; r++) {
      cells.push(
        <line
          key={`hr-${r}`}
          x1={ox}
          y1={oy + r * unit}
          x2={ox + w}
          y2={oy + r * unit}
          stroke="rgba(56,189,248,0.22)"
          strokeWidth="1"
        />,
      );
    }

    graphic = (
      <g>
        <rect x={ox} y={oy} width={w} height={h} rx="2" fill={`url(#${uid}-fill)`} />
        {cells}
        {slug === "quadrilateros" ? (
          <line
            x1={ox}
            y1={oy + h}
            x2={ox + w}
            y2={oy}
            stroke={amber}
            strokeWidth="2"
            strokeDasharray="6 4"
          />
        ) : null}
        <rect
          x={ox}
          y={oy}
          width={w}
          height={h}
          rx="2"
          fill="none"
          stroke={emerald}
          strokeWidth="2.6"
        />
        {/* Ângulo reto no canto */}
        <path d={`M ${ox} ${oy + h - 12} h 12 v 12`} fill="none" stroke={sky} strokeWidth="1.5" />

        {vertex(ox, oy, undefined, 0, 0, sky)}
        {vertex(ox + w, oy, undefined, 0, 0, sky)}
        {vertex(ox, oy + h, undefined, 0, 0, sky)}
        {vertex(ox + w, oy + h, undefined, 0, 0, sky)}

        <text x={ox + w / 2} y={oy + h + 22} textAnchor="middle" className="geo-label" fill="#BAE6FD">
          base b = {n} u
        </text>
        <text x={ox + w + 12} y={oy + h / 2 + 4} className="geo-label" fill="#A7F3D0">
          h = 4 u
        </text>
        {slug === "quadrilateros" ? (
          <text
            x={ox + w / 2 - 4}
            y={oy + h / 2 - 6}
            textAnchor="middle"
            className="geo-label"
            fill="#FDE68A"
          >
            d = {Math.hypot(n, 4).toFixed(2)}
          </text>
        ) : (
          <text
            x={ox + w / 2}
            y={oy + h / 2 + 5}
            textAnchor="middle"
            className="geo-label"
            fill="#F2F4F8"
          >
            {n * 4} u²
          </text>
        )}
      </g>
    );
  } else if (slug === "circunferencia-e-circulo") {
    const cx = 180;
    const cy = 122;
    const r = 24 + n * 11;
    const [px, py] = polar(cx, cy, r, 32);

    graphic = (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={`url(#${uid}-radial)`} stroke={sky} strokeWidth="2.6" />
        {/* Diâmetro tracejado */}
        <line
          x1={cx - r}
          y1={cy}
          x2={cx + r}
          y2={cy}
          stroke={violet}
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        {/* Raio luminoso */}
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={amber} strokeWidth="2.4" strokeLinecap="round" />
        {vertex(cx, cy, "O", -18, 16, amber)}
        {vertex(px, py, "P", 8, -6, sky)}
        <text x={(cx + px) / 2 - 6} y={(cy + py) / 2 - 8} className="geo-label" fill="#FDE68A">
          r = {n}
        </text>
        <text x={cx - r / 2} y={cy + 16} textAnchor="middle" className="geo-muted" fill="#C4B5FD">
          d = {2 * n}
        </text>
      </g>
    );
  } else if (slug === "semelhanca-e-teorema-de-tales") {
    const bigBase = 170;
    const bigH = 148;
    const bx = 172;
    const by = 204;
    const ratio = 1 / n;
    const smallBase = bigBase * ratio;
    const smallH = bigH * ratio;
    const sx = 46;
    const sy = 204;

    graphic = (
      <g>
        {/* Triângulo menor */}
        <polygon
          points={`${sx},${sy} ${sx + smallBase},${sy} ${sx + smallBase * 0.45},${sy - smallH}`}
          fill="rgba(167,139,250,0.2)"
          stroke={violet}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Triângulo maior */}
        <polygon
          points={`${bx},${by} ${bx + bigBase},${by} ${bx + bigBase * 0.45},${by - bigH}`}
          fill={`url(#${uid}-fill)`}
          stroke={sky}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Linha tracejada ligando vértices correspondentes */}
        <line
          x1={sx + smallBase * 0.45}
          y1={sy - smallH}
          x2={bx + bigBase * 0.45}
          y2={by - bigH}
          stroke={amber}
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        {vertex(sx + smallBase * 0.45, sy - smallH, "A", -14, -8, violet)}
        {vertex(bx + bigBase * 0.45, by - bigH, "A′", 8, -8, sky)}
        <text x={sx + smallBase / 2} y={sy + 20} textAnchor="middle" className="geo-label" fill="#C4B5FD">
          1
        </text>
        <text x={bx + bigBase / 2} y={by + 20} textAnchor="middle" className="geo-label" fill="#BAE6FD">
          k = {n}
        </text>
        <text x={(sx + bx) / 2 + 18} y={64} textAnchor="middle" className="geo-label" fill="#FDE68A">
          Áreas: {(n * n).toFixed(2).replace(/\.00$/, "")}:1
        </text>
      </g>
    );
  } else if (slug === "relacoes-metricas-e-pitagoras") {
    const a = 3;
    const b = n;
    const unit = Math.min(18, 108 / (a + b));
    const ax = 152;
    const ay = 166;
    const bx = ax + a * unit;
    const by = ay;
    const cx = bx;
    const cy = ay - b * unit;

    // Quadrado sobre hipotenusa AC (vetor dx = cx-ax, dy = cy-ay; perpendicular externa: (dy, -dx))
    const dx = cx - ax;
    const dy = cy - ay;
    const hx1 = ax + dy;
    const hy1 = ay - dx;
    const hx2 = cx + dy;
    const hy2 = cy - dx;

    graphic = (
      <g>
        {/* Quadrado sobre cateto a = 3 */}
        <rect
          x={ax}
          y={ay}
          width={a * unit}
          height={a * unit}
          fill="rgba(167,139,250,0.18)"
          stroke={violet}
          strokeWidth="1.8"
        />
        <text x={ax + (a * unit) / 2} y={ay + (a * unit) / 2 + 4} textAnchor="middle" className="geo-label" fill="#C4B5FD">
          3² = 9
        </text>

        {/* Quadrado sobre cateto b = n */}
        <rect
          x={bx}
          y={cy}
          width={b * unit}
          height={b * unit}
          fill="rgba(52,211,153,0.18)"
          stroke={emerald}
          strokeWidth="1.8"
        />
        <text x={bx + (b * unit) / 2} y={cy + (b * unit) / 2 + 4} textAnchor="middle" className="geo-label" fill="#A7F3D0">
          {b}² = {(b * b).toFixed(1).replace(/\.0$/, "")}
        </text>

        {/* Quadrado sobre a hipotenusa c */}
        <polygon
          points={`${ax},${ay} ${cx},${cy} ${hx2.toFixed(1)},${hy2.toFixed(1)} ${hx1.toFixed(1)},${hy1.toFixed(1)}`}
          fill="rgba(56,189,248,0.18)"
          stroke={sky}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <text
          x={(ax + cx + hx1 + hx2) / 4}
          y={(ay + cy + hy1 + hy2) / 4 + 4}
          textAnchor="middle"
          className="geo-label"
          fill="#BAE6FD"
        >
          c² = {(9 + b * b).toFixed(1).replace(/\.0$/, "")}
        </text>

        {/* Triângulo retângulo em destaque */}
        <polygon
          points={`${ax},${ay} ${bx},${by} ${cx},${cy}`}
          fill="rgba(14,165,233,0.28)"
          stroke="#F2F4F8"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d={`M ${bx - 11} ${by} v -11 h 11`} fill="none" stroke={amber} strokeWidth="1.8" />
        {vertex(ax, ay, undefined, 0, 0, sky)}
        {vertex(bx, by, undefined, 0, 0, amber)}
        {vertex(cx, cy, undefined, 0, 0, emerald)}
      </g>
    );
  } else if (slug === "razoes-trigonometricas") {
    const rad = (n * Math.PI) / 180;
    const hyp = 168;
    const ox = 86;
    const oy = 194;
    const hx = ox + hyp * Math.cos(rad);
    const hy = oy - hyp * Math.sin(rad);

    graphic = (
      <g>
        <polygon
          points={`${ox},${oy} ${hx.toFixed(1)},${oy} ${hx.toFixed(1)},${hy.toFixed(1)}`}
          fill={`url(#${uid}-fill)`}
        />
        <path d={sectorPath(ox, oy, 30, 0, n)} fill="rgba(251,191,36,0.22)" stroke={amber} strokeWidth="1.5" />
        {/* Adjacente (violeta) */}
        <line x1={ox} y1={oy} x2={hx} y2={oy} stroke={violet} strokeWidth="3" strokeLinecap="round" />
        {/* Oposto (verde) */}
        <line x1={hx} y1={oy} x2={hx} y2={hy} stroke={emerald} strokeWidth="3" strokeLinecap="round" />
        {/* Hipotenusa (azul) */}
        <line x1={ox} y1={oy} x2={hx} y2={hy} stroke={sky} strokeWidth="3" strokeLinecap="round" />
        {/* Ângulo reto */}
        <path d={`M ${hx - 12} ${oy} v -12 h 12`} fill="none" stroke="#F2F4F8" strokeWidth="1.6" />

        {vertex(ox, oy, `θ = ${n}°`, -34, -12, amber)}
        {vertex(hx, oy, undefined, 0, 0, violet)}
        {vertex(hx, hy, undefined, 0, 0, emerald)}

        <text x={(ox + hx) / 2} y={oy + 22} textAnchor="middle" className="geo-label" fill="#C4B5FD">
          adjacente
        </text>
        <text x={hx + 12} y={(oy + hy) / 2 + 4} className="geo-label" fill="#A7F3D0">
          oposto
        </text>
        <text x={(ox + hx) / 2 - 22} y={(oy + hy) / 2 - 12} textAnchor="middle" className="geo-label" fill="#BAE6FD">
          hipotenusa
        </text>
      </g>
    );
  } else if (slug === "ciclo-trigonometrico" || slug === "identidades-e-equacoes") {
    const cx = 180;
    const cy = 124;
    const r = 84;
    const [px, py] = polar(cx, cy, r, n);

    graphic = (
      <g>
        {/* Eixos X e Y */}
        <line x1="48" y1={cy} x2="312" y2={cy} stroke="rgba(148,163,184,0.45)" strokeWidth="1.4" markerEnd={`url(#${uid}-arrow-muted)`} />
        <line x1={cx} y1="226" x2={cx} y2="22" stroke="rgba(148,163,184,0.45)" strokeWidth="1.4" markerEnd={`url(#${uid}-arrow-muted)`} />
        <text x="304" y={cy - 8} className="geo-muted">cos</text>
        <text x={cx + 8} y="30" className="geo-muted">sen</text>
        <text x={cx + 58} y={cy - 60} className="geo-quad">I</text>
        <text x={cx - 66} y={cy - 60} className="geo-quad">II</text>
        <text x={cx - 68} y={cy + 70} className="geo-quad">III</text>
        <text x={cx + 56} y={cy + 70} className="geo-quad">IV</text>

        {/* Círculo unitário */}
        <circle cx={cx} cy={cy} r={r} fill="rgba(14,165,233,0.06)" stroke="rgba(56,189,248,0.55)" strokeWidth="2" />

        {/* Arco do ângulo θ */}
        {n > 0 && n < 360 ? (
          <>
            <path d={sectorPath(cx, cy, 24, 0, n)} fill="rgba(251,191,36,0.18)" />
            <path d={arcOnlyPath(cx, cy, r, 0, n)} fill="none" stroke={amber} strokeWidth="2.6" />
          </>
        ) : null}

        {/* Projeções cos θ (eixo X) e sen θ (vertical até P) */}
        <line x1={cx} y1={cy} x2={px} y2={cy} stroke={violet} strokeWidth="3" strokeLinecap="round" />
        <line x1={px} y1={cy} x2={px} y2={py} stroke={emerald} strokeWidth="3" strokeLinecap="round" />
        <line x1={cx} y1={py} x2={px} y2={py} stroke="rgba(52,211,153,0.35)" strokeWidth="1.2" strokeDasharray="4 3" />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke={sky} strokeWidth="2.4" strokeLinecap="round" />

        {vertex(cx, cy, undefined, 0, 0, "#94A3B8")}
        {vertex(px, py, `P(${n}°)`, px >= cx ? 10 : -46, py <= cy ? -10 : 18, sky)}
      </g>
    );
  } else if (slug === "lei-dos-senos-e-cossenos") {
    const rad = (n * Math.PI) / 180;
    const ox = 152;
    const oy = 192;
    const lenA = 112; // representa 5
    const lenB = 134; // representa 6
    const ax = ox + lenA;
    const px = ox + lenB * Math.cos(rad);
    const py = oy - lenB * Math.sin(rad);
    const cVal = Math.sqrt(61 - 60 * Math.cos(rad));

    graphic = (
      <g>
        <polygon
          points={`${ox},${oy} ${ax},${oy} ${px.toFixed(1)},${py.toFixed(1)}`}
          fill={`url(#${uid}-fill)`}
          stroke={sky}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d={sectorPath(ox, oy, 28, 0, n)} fill="rgba(251,191,36,0.22)" stroke={amber} strokeWidth="1.5" />
        <line x1={ax} y1={oy} x2={px} y2={py} stroke={emerald} strokeWidth="2.8" strokeLinecap="round" />

        {vertex(ox, oy, `θ = ${n}°`, -18, 22, amber)}
        {vertex(ax, oy, "B", 8, 16, sky)}
        {vertex(px, py, "C", -14, -10, emerald)}

        <text x={(ox + ax) / 2} y={oy + 20} textAnchor="middle" className="geo-label" fill="#BAE6FD">a = 5</text>
        <text x={(ox + px) / 2 - 18} y={(oy + py) / 2 - 6} className="geo-label" fill="#C4B5FD">b = 6</text>
        <text x={(ax + px) / 2 + 12} y={(oy + py) / 2 - 6} className="geo-label" fill="#A7F3D0">
          c = {cVal.toFixed(2)}
        </text>
      </g>
    );
  } else if (slug === "ponto-reta-e-plano") {
    const planeY = 172;
    const py = planeY - 22 - n * 14;

    graphic = (
      <g>
        {/* Plano α em perspectiva */}
        <polygon
          points="42,172 180,126 318,172 180,218"
          fill="rgba(14,165,233,0.14)"
          stroke={sky}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <text x="278" y="180" className="geo-label" fill="#BAE6FD">α</text>

        {/* Sombra da projeção P' */}
        <ellipse cx="180" cy={planeY} rx="18" ry="6" fill="rgba(52,211,153,0.22)" />
        {/* Segmento perpendicular PP' */}
        <line
          x1="180"
          y1={py}
          x2="180"
          y2={planeY}
          stroke={amber}
          strokeWidth="2.6"
          strokeDasharray="6 4"
        />
        {/* Marca de 90° */}
        <path d={`M 180 ${planeY - 12} L 192 ${planeY - 8} L 192 ${planeY + 4}`} fill="none" stroke={emerald} strokeWidth="1.6" />

        {vertex(180, planeY, "P′", -22, 16, emerald)}
        {vertex(180, py, "P", 10, -4, amber)}
        <text x="196" y={(py + planeY) / 2 + 4} className="geo-label" fill="#FDE68A">
          d = {n} u
        </text>
      </g>
    );
  } else if (slug === "geometria-analitica") {
    const ox = 64;
    const oy = 194;
    const ux = 28;
    const uy = 30;
    const bx = ox + n * ux;
    const by = oy - 3 * uy;

    graphic = (
      <g>
        {/* Eixos cartesianos */}
        <line x1="32" y1={oy} x2="332" y2={oy} stroke="rgba(148,163,184,0.55)" strokeWidth="1.6" markerEnd={`url(#${uid}-arrow-muted)`} />
        <line x1={ox} y1="224" x2={ox} y2="24" stroke="rgba(148,163,184,0.55)" strokeWidth="1.6" markerEnd={`url(#${uid}-arrow-muted)`} />
        <text x="326" y={oy - 8} className="geo-muted">x</text>
        <text x={ox + 8} y="32" className="geo-muted">y</text>

        {/* Triângulo Δx e Δy */}
        <polygon points={`${ox},${oy} ${bx},${oy} ${bx},${by}`} fill="rgba(14,165,233,0.12)" />
        <line x1={ox} y1={oy} x2={bx} y2={oy} stroke={violet} strokeWidth="2.4" strokeDasharray="5 4" />
        <line x1={bx} y1={oy} x2={bx} y2={by} stroke={emerald} strokeWidth="2.4" strokeDasharray="5 4" />
        <line x1={ox} y1={oy} x2={bx} y2={by} stroke={sky} strokeWidth="2.8" strokeLinecap="round" />

        {vertex(ox, oy, "A(0,0)", -34, 20, violet)}
        {vertex(bx, by, `B(${n},3)`, -12, -12, sky)}
        {vertex((ox + bx) / 2, (oy + by) / 2, "M", -14, -10, amber)}

        <text x={(ox + bx) / 2} y={oy + 18} textAnchor="middle" className="geo-label" fill="#C4B5FD">Δx = {n}</text>
        <text x={bx + 10} y={(oy + by) / 2 + 4} className="geo-label" fill="#A7F3D0">Δy = 3</text>
      </g>
    );
  } else if (slug === "circunferencia-e-conicas") {
    const cx = 180;
    const cy = 122;
    const axes = (
      <>
        <line x1="30" y1={cy} x2="330" y2={cy} stroke="rgba(148,163,184,0.4)" strokeWidth="1.4" markerEnd={`url(#${uid}-arrow-muted)`} />
        <line x1={cx} y1="228" x2={cx} y2="20" stroke="rgba(148,163,184,0.4)" strokeWidth="1.4" markerEnd={`url(#${uid}-arrow-muted)`} />
      </>
    );

    if (conic === "Elipse") {
      const rx = 105; // a = 7
      const ry = n * 14; // b = n
      const cFocus = Math.sqrt(Math.max(0, 49 - n * n)) * 15;
      graphic = (
        <g>
          {axes}
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${uid}-radial)`} stroke={sky} strokeWidth="2.6" />
          {vertex(cx - cFocus, cy, "F₁", -10, 18, amber)}
          {vertex(cx + cFocus, cy, "F₂", -4, 18, amber)}
          <text x={cx + rx - 14} y={cy - 10} className="geo-label" fill="#BAE6FD">a=7</text>
          <text x={cx + 8} y={cy - ry - 6} className="geo-label" fill="#A7F3D0">b={n}</text>
        </g>
      );
    } else if (conic === "Parábola") {
      const vx = 148;
      const pPx = n * 12;
      const pts = Array.from({ length: 41 }, (_, i) => {
        const yOff = -88 + i * 4.4;
        const xVal = vx + (yOff * yOff) / (4 * pPx);
        return `${i === 0 ? "M" : "L"}${xVal.toFixed(1)} ${(cy - yOff).toFixed(1)}`;
      }).join(" ");
      graphic = (
        <g>
          {axes}
          {/* Diretriz x = -p */}
          <line x1={vx - pPx} y1="24" x2={vx - pPx} y2="222" stroke={violet} strokeWidth="2" strokeDasharray="6 4" />
          <text x={vx - pPx - 4} y="38" textAnchor="end" className="geo-label" fill="#C4B5FD">diretriz</text>
          <path d={pts} fill="none" stroke={sky} strokeWidth="2.8" strokeLinecap="round" />
          {vertex(vx, cy, "V", -18, 16, emerald)}
          {vertex(vx + pPx, cy, `F(${n},0)`, 8, -10, amber)}
        </g>
      );
    } else if (conic === "Hipérbole") {
      const aPx = n * 12;
      const bPx = 5 * 12;
      const branch = (sign: number) =>
        Array.from({ length: 33 }, (_, i) => {
          const t = -1.25 + i * (2.5 / 32);
          const x = cx + sign * aPx * Math.cosh(t);
          const y = cy - bPx * Math.sinh(t);
          return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
        }).join(" ");
      const slope = bPx / aPx;
      graphic = (
        <g>
          {axes}
          {/* Assíntotas */}
          <line x1={cx - 135} y1={cy + 135 * slope} x2={cx + 135} y2={cy - 135 * slope} stroke={violet} strokeWidth="1.4" strokeDasharray="5 4" />
          <line x1={cx - 135} y1={cy - 135 * slope} x2={cx + 135} y2={cy + 135 * slope} stroke={violet} strokeWidth="1.4" strokeDasharray="5 4" />
          <path d={branch(-1)} fill="none" stroke={sky} strokeWidth="2.8" />
          <path d={branch(1)} fill="none" stroke={sky} strokeWidth="2.8" />
          {vertex(cx - aPx, cy, "A₁", -18, -10, amber)}
          {vertex(cx + aPx, cy, "A₂", 8, -10, amber)}
        </g>
      );
    } else {
      const rPx = 22 + n * 12;
      graphic = (
        <g>
          {axes}
          <circle cx={cx} cy={cy} r={rPx} fill={`url(#${uid}-radial)`} stroke={sky} strokeWidth="2.6" />
          <line x1={cx} y1={cy} x2={cx + rPx * Math.cos(0.6)} y2={cy - rPx * Math.sin(0.6)} stroke={amber} strokeWidth="2.2" />
          {vertex(cx, cy, "O(0,0)", -42, 18, violet)}
          {vertex(cx + rPx * Math.cos(0.6), cy - rPx * Math.sin(0.6), `r=${n}`, 8, -8, amber)}
        </g>
      );
    }
  } else {
    // Vetores: u=(n,0), v=(0,3), u+v=(n,3) com setas SVG reais e paralelogramo
    const ox = 66;
    const oy = 192;
    const ux = 28;
    const uy = 30;
    const vx = ox + n * ux;
    const vy = oy - 3 * uy;

    graphic = (
      <g>
        <line x1="34" y1={oy} x2="330" y2={oy} stroke="rgba(148,163,184,0.45)" strokeWidth="1.4" />
        <line x1={ox} y1="222" x2={ox} y2="26" stroke="rgba(148,163,184,0.45)" strokeWidth="1.4" />

        {/* Paralelogramo tracejado */}
        <polygon points={`${ox},${oy} ${vx},${oy} ${vx},${vy} ${ox},${vy}`} fill="rgba(14,165,233,0.1)" />
        <line x1={ox} y1={vy} x2={vx} y2={vy} stroke="rgba(167,139,250,0.4)" strokeWidth="1.5" strokeDasharray="5 4" />
        <line x1={vx} y1={oy} x2={vx} y2={vy} stroke="rgba(52,211,153,0.4)" strokeWidth="1.5" strokeDasharray="5 4" />

        {/* Vetor u (violeta) */}
        <line x1={ox} y1={oy} x2={vx} y2={oy} stroke={violet} strokeWidth="3" markerEnd={`url(#${uid}-arrow-violet)`} />
        {/* Vetor v (verde) */}
        <line x1={ox} y1={oy} x2={ox} y2={vy} stroke={emerald} strokeWidth="3" markerEnd={`url(#${uid}-arrow-emerald)`} />
        {/* Resultante u + v (azul) */}
        <line x1={ox} y1={oy} x2={vx} y2={vy} stroke={sky} strokeWidth="3.2" markerEnd={`url(#${uid}-arrow-sky)`} />

        <text x={(ox + vx) / 2} y={oy + 20} textAnchor="middle" className="geo-label" fill="#C4B5FD">
          u = ({n}, 0)
        </text>
        <text x={ox - 10} y={(oy + vy) / 2 + 4} textAnchor="end" className="geo-label" fill="#A7F3D0">
          v = (0, 3)
        </text>
        <text x={vx + 8} y={vy - 6} className="geo-label" fill="#BAE6FD">
          u + v = ({n}, 3)
        </text>
      </g>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-[#090C12] p-3 shadow-card">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-exatas/60 to-transparent"
      />
      <svg
        viewBox="0 0 360 245"
        role="img"
        aria-label={`Diagrama interativo: ${specs[slug].title}`}
        className="geometry-figure mx-auto block h-auto w-full max-w-[26rem]"
      >
        <title>{specs[slug].title}</title>
        <defs>
          <pattern id={`${uid}-grid`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(56, 189, 248, 0.08)" strokeWidth="1" />
          </pattern>
          <radialGradient id={`${uid}-bg-glow`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#090C12" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-fill`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.12" />
          </linearGradient>
          <radialGradient id={`${uid}-radial`} cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.06" />
          </radialGradient>
          <marker id={`${uid}-arrow-sky`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill={sky} />
          </marker>
          <marker id={`${uid}-arrow-violet`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill={violet} />
          </marker>
          <marker id={`${uid}-arrow-emerald`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill={emerald} />
          </marker>
          <marker id={`${uid}-arrow-muted`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="rgba(148,163,184,0.7)" />
          </marker>
        </defs>

        <rect width="360" height="245" fill={`url(#${uid}-grid)`} />
        <rect width="360" height="245" fill={`url(#${uid}-bg-glow)`} />
        {graphic}
      </svg>
    </div>
  );
}

export function GeometryVisual({ slug, className = "" }: GeometryVisualProps) {
  const spec = specs[slug];
  const id = useId();
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(spec?.defaultValue ?? spec?.min ?? 1);
  const [playing, setPlaying] = useState(false);
  const [solid, setSolid] = useState("Cilindro");
  const [polyhedron, setPolyhedron] = useState("Cubo");
  const [pyramidSides, setPyramidSides] = useState(4);
  const [conic, setConic] = useState("Circunferência");
  const dirRef = useRef(1);
  const animValRef = useRef(value);

  const is3D = slug === "prismas-e-piramides" || slug === "cilindros-cones-e-esferas";

  useEffect(() => {
    animValRef.current = value;
  }, [value]);

  useEffect(() => {
    if (!playing || !spec || reduceMotion) return;
    let raf = 0;
    let last = performance.now();
    const span = spec.max - spec.min;
    const speed = span / 4.2; // ciclo completo suave em ~4.2s

    const tick = (now: number) => {
      const dt = Math.min(48, now - last) / 1000;
      last = now;
      let next = animValRef.current + dirRef.current * speed * dt;
      if (next >= spec.max) {
        next = spec.max;
        dirRef.current = -1;
      } else if (next <= spec.min) {
        next = spec.min;
        dirRef.current = 1;
      }
      animValRef.current = next;
      const decimals = spec.step < 1 ? 1 : 0;
      const rounded = Number(next.toFixed(decimals));
      setValue((prev) => (prev === rounded ? prev : rounded));
      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [playing, spec, reduceMotion]);

  if (!spec) return null;

  const activeSub =
    slug === "prismas-e-piramides"
      ? polyhedron
      : slug === "cilindros-cones-e-esferas"
        ? solid
        : slug === "circunferencia-e-conicas"
          ? conic
          : undefined;

  const metrics = spec.metrics(value, activeSub);
  const formulaText = spec.formula(value, activeSub);

  const renderSegmented = (
    legend: string,
    items: string[],
    current: string,
    onSelect: (item: string) => void,
    layoutKey: string,
  ) => (
    <fieldset className="flex flex-wrap gap-1.5">
      <legend className="sr-only">{legend}</legend>
      {items.map((item) => {
        const active = current === item;
        return (
          <button
            key={item}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(item)}
            className={`relative isolate inline-flex h-9 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96] ${
              active
                ? "border-transparent text-[#BAE6FD]"
                : "border-line-strong bg-surface text-text-soft hover:bg-surface-2 hover:text-text"
            }`}
          >
            {active ? (
              <motion.span
                layoutId={`${id}-${layoutKey}`}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 400, damping: 30 }
                }
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-full border border-exatas/55 bg-exatas/15"
              />
            ) : null}
            {item}
          </button>
        );
      })}
    </fieldset>
  );

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`relative overflow-hidden rounded-2xl border border-line-strong bg-surface/95 p-5 shadow-lift sm:p-6 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-exatas/70 to-transparent"
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-exatas/35 bg-exatas/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]">
            <Sparkles size={11} aria-hidden="true" />
            Laboratório visual
          </span>
          <h3 id={`${id}-title`} className="font-display text-lg font-semibold text-text">
            {spec.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {!is3D ? (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={playing}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96] ${
                playing
                  ? "border-exatas/55 bg-exatas/15 text-[#BAE6FD]"
                  : "border-line-strong bg-surface-2 text-text-soft hover:border-line-ui hover:text-text"
              }`}
            >
              {playing ? (
                <>
                  <Pause size={12} aria-hidden="true" /> Pausar
                </>
              ) : (
                <>
                  <Play size={12} aria-hidden="true" /> Animar
                </>
              )}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setValue(spec.defaultValue);
            }}
            aria-label="Restaurar valor padrão"
            title="Restaurar valor inicial"
            className="grid h-8 w-8 place-items-center rounded-full border border-line-strong bg-surface-2 text-text-muted transition-colors hover:border-line-ui hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.95]"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.18fr)_minmax(15rem,0.82fr)]">
        {/* Palco Visual (2D Blueprint ou Motor 3D WebGL) */}
        <div className="min-w-0">
          {slug === "prismas-e-piramides" ? (
            <Solid3D
              solid={
                polyhedron === "Cubo"
                  ? "cube"
                  : polyhedron === "Prisma Tri."
                    ? "tri-prism"
                    : polyhedron === "Pirâmide"
                      ? "pyramid"
                      : polyhedron === "Octaedro"
                        ? "octahedron"
                        : polyhedron === "Comparar 1/3"
                          ? "compare-third"
                          : "prism"
              }
              dimensions={{
                width: value,
                depth: value,
                height: polyhedron === "Cubo" ? value : 4,
                sides: pyramidSides,
              }}
            />
          ) : slug === "cilindros-cones-e-esferas" ? (
            <Solid3D
              solid={
                solid === "Cilindro"
                  ? "cylinder"
                  : solid === "Cone"
                    ? "cone"
                    : solid === "Tronco"
                      ? "frustum"
                      : "sphere"
              }
              dimensions={{ radius: value, height: 2 * value }}
            />
          ) : (
            <Figure slug={slug} n={value} conic={conic} uid={id} />
          )}
        </div>

        {/* Painel de Controles e Telemetria */}
        <div className="min-w-0 space-y-4">
          <p className="text-sm leading-relaxed text-text-soft [text-wrap:pretty]">
            {spec.hint}
          </p>

          {slug === "prismas-e-piramides"
            ? renderSegmented(
                "Tipo de sólido",
                ["Cubo", "Prisma", "Prisma Tri.", "Pirâmide", "Octaedro", "Comparar 1/3"],
                polyhedron,
                setPolyhedron,
                "poly",
              )
            : null}
          {slug === "prismas-e-piramides" && polyhedron === "Pirâmide" ? (
            <div className="rounded-xl border border-line bg-surface-2/75 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-[0.06em] text-text-muted">
                  Lados da base (n)
                </span>
                <span className="font-mono font-semibold text-[#BAE6FD]">{pyramidSides} lados</span>
              </div>
              <input
                type="range"
                min={3}
                max={8}
                step={1}
                value={pyramidSides}
                onChange={(e) => setPyramidSides(Number(e.target.value))}
                aria-label="Número de lados da base da pirâmide"
                className="mt-1.5 w-full cursor-pointer accent-exatas"
              />
            </div>
          ) : null}
          {slug === "cilindros-cones-e-esferas"
            ? renderSegmented(
                "Sólido de revolução",
                ["Cilindro", "Cone", "Esfera", "Tronco"],
                solid,
                setSolid,
                "solid",
              )
            : null}
          {slug === "circunferencia-e-conicas"
            ? renderSegmented(
                "Curva cônica",
                ["Circunferência", "Elipse", "Parábola", "Hipérbole"],
                conic,
                setConic,
                "conic",
              )
            : null}

          <div className="rounded-xl border border-line bg-surface-2/85 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${id}-range`} className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
                {spec.label}
              </label>
              <output
                htmlFor={`${id}-range`}
                className="rounded-full border border-exatas/40 bg-exatas/15 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#BAE6FD]"
              >
                {value}
                {spec.unit ?? ""}
              </output>
            </div>

            <input
              id={`${id}-range`}
              type="range"
              min={spec.min}
              max={spec.max}
              step={spec.step}
              value={value}
              onChange={(e) => {
                setPlaying(false);
                setValue(Number(e.target.value));
              }}
              className="mt-2.5 h-8 w-full cursor-pointer accent-exatas"
              aria-valuetext={`${value}${spec.unit ?? ""}`}
            />

            {spec.presets && spec.presets.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {spec.presets.map((preset) => {
                  const isCurrent = Math.abs(value - preset.value) < 0.001;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setValue(preset.value);
                      }}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96] ${
                        isCurrent
                          ? "border-exatas/50 bg-exatas/15 text-[#BAE6FD]"
                          : "border-line bg-surface text-text-muted hover:border-line-strong hover:text-text"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Cards de Métricas ao Vivo */}
          <div className="grid grid-cols-3 gap-2">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className={`rounded-xl border px-2.5 py-2 text-center ${
                  TONE_CLASS[metric.tone ?? "sky"]
                }`}
              >
                <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.05em] opacity-85">
                  {metric.label}
                </span>
                <span className="mt-0.5 block truncate font-mono text-xs font-semibold tabular-nums text-text">
                  {metric.value}
                </span>
              </div>
            ))}
          </div>

          <p
            aria-live="polite"
            className="rounded-xl border border-line bg-deep/80 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-text-soft"
          >
            {formulaText}
          </p>

          {slug === "circunferencia-e-conicas" ? (
            <p className="text-xs text-text-muted">
              Cônicas são curvas planas; para girar sólidos em 3D,{" "}
              <a
                href="/exatas/geometria/cilindros-cones-e-esferas/"
                className="text-[#BAE6FD] underline underline-offset-4 hover:text-text"
              >
                abra os sólidos de revolução
              </a>
              .
            </p>
          ) : null}
        </div>
      </div>

      <style jsx global>{`
        .geometry-figure .geo-label {
          font: 600 12px var(--font-inter), system-ui, sans-serif;
          stroke: #090c12;
          stroke-width: 3.5px;
          paint-order: stroke fill;
          stroke-linejoin: round;
        }
        .geometry-figure .geo-muted {
          fill: #94a3b8;
          font: 600 11px var(--font-inter), system-ui, sans-serif;
          stroke: #090c12;
          stroke-width: 3px;
          paint-order: stroke fill;
        }
        .geometry-figure .geo-quad {
          fill: rgba(148, 163, 184, 0.32);
          font: 600 12px var(--font-fraunces), Georgia, serif;
        }
      `}</style>
    </section>
  );
}

export const geometryVisualSlugs = slugs;
