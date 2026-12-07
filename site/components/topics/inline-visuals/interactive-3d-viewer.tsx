"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Box, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

export type Scene3DId = "molecules" | "virus-dna" | "kepler-orbit" | "earth-layers";

type Vec3 = [number, number, number];

type Sphere3D = {
  kind: "sphere";
  p: Vec3;
  r: number;
  color: string;
  label?: string;
  alpha?: number;
};

type Segment3D = {
  kind: "segment";
  a: Vec3;
  b: Vec3;
  color: string;
  width: number;
  alpha?: number;
};

type Tri3D = {
  kind: "tri";
  a: Vec3;
  b: Vec3;
  c: Vec3;
  baseColor: [number, number, number];
  alpha?: number;
};

type Prim3D = Sphere3D | Segment3D | Tri3D;

type SubModeSpec = {
  id: string;
  label: string;
  caption: string;
};

const SCENE_META: Record<
  Scene3DId,
  {
    tag: string;
    title: string;
    subtitle: string;
    modes: SubModeSpec[];
  }
> = {
  molecules: {
    tag: "Estúdio 3D Interativo · Química Espacial",
    title: "Geometria Molecular 3D (Arraste para girar 360°)",
    subtitle: "Inspecione ângulos de ligação reais previstos pela teoria VSEPR/RPECV e hibridização espacial.",
    modes: [
      { id: "ch4", label: "CH₄ · Tetraédrica (109,5°)", caption: "Carbono sp³ no centro com 4 ligações simples simétricas a 109,5° (apolar)." },
      { id: "h2o", label: "H₂O · Angular (104,5°)", caption: "Oxigênio com 2 pares de elétrons livres que comprimem o ângulo H–O–H para 104,5° (polar!)." },
      { id: "co2", label: "CO₂ · Linear (180°)", caption: "Carbono sp com duas ligações duplas opostas a 180° — vetores dipolo se cancelam (apolar)." },
      { id: "nh3", label: "NH₃ · Piramidal (107°)", caption: "Nitrogênio com 1 par de elétrons livres no topo empurra os 3 hidrogênios para baixo (polar)." },
      { id: "c6h6", label: "C₆H₆ · Benzeno (120°)", caption: "Anel aromático plano com 6 carbonos sp² em ressonância (nuvem π deslocalizada)." },
    ],
  },
  "virus-dna": {
    tag: "Estúdio 3D Interativo · Biologia Estrutural",
    title: "Capsídeo Viral Icosaédrico 3D & Dupla-Hélice de DNA 3D",
    subtitle: "Gire em 360° a geometria de 20 faces triangulares do capsídeo viral (espículas de ligação) ou a hélice antiparalela do DNA.",
    modes: [
      { id: "virus", label: "Capsídeo Viral 3D (Icosaedro)", caption: "Geometria icosaédrica de alta simetria (20 faces triangulares + espículas glicoproteicas de encaixe nos receptores celulares)." },
      { id: "dna", label: "Dupla-Hélice de DNA 3D", caption: "Duas fitas antiparalelas (5'→3' e 3'→5') unidas por pontes de hidrogênio entre bases complementares (A=T e C≡G)." },
    ],
  },
  "kepler-orbit": {
    tag: "Estúdio 3D Interativo · Física Espacial",
    title: "Órbita Elíptica de Kepler 3D & Campo Magnético Dipolar 3D",
    subtitle: "Visualize no espaço tridimensional a inclinação orbital (periélio × afélio) e as linhas fechadas do campo magnético B.",
    modes: [
      { id: "kepler", label: "Órbita Elíptica (Kepler)", caption: "O Sol ocupa um dos focos da elipse; no periélio (mais perto) a velocidade orbital é máxima e no afélio é mínima." },
      { id: "magnet", label: "Campo Magnético 3D (N → S)", caption: "Linhas de indução saem do polo Norte (vermelho) e entram no polo Sul (azul) formando laços fechados em 3D." },
    ],
  },
  "earth-layers": {
    tag: "Estúdio 3D Interativo · Geografia Física",
    title: "Globo Terrestre 3D: Camadas Internas e Atmosfera (até Exosfera)",
    subtitle: "Gire o planeta para visualizar a estrutura interna (Núcleo, Manto, Crosta) e os envelopes atmosféricos concêntricos.",
    modes: [
      { id: "interior", label: "Estrutura Interna (Corte 3D)", caption: "Núcleo interno sólido (Fe/Ni), núcleo externo líquido (gera o campo magnético), manto convectivo e crosta/litosfera." },
      { id: "atmosfera", label: "Camadas da Atmosfera 3D", caption: "Troposfera (tempo/nuvens), Estratosfera (ozônio O₃), Mesosfera, Termosfera (auroras/ISS) e Exosfera (> 600 km)." },
    ],
  },
};

function rotatePoint(p: Vec3, yaw: number, pitch: number): Vec3 {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  const x1 = p[0] * cy + p[2] * sy;
  const z1 = -p[0] * sy + p[2] * cy;
  const y2 = p[1] * cp - z1 * sp;
  const z2 = p[1] * sp + z1 * cp;
  return [x1, y2, z2];
}

function buildIcosahedron(): { verts: Vec3[]; faces: [number, number, number][] } {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: Vec3[] = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  const verts: Vec3[] = raw.map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [(x / len) * 1.15, (y / len) * 1.15, (z / len) * 1.15];
  });
  const faces: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  return { verts, faces };
}

const ICO = buildIcosahedron();

function buildScenePrimitives(scene: Scene3DId, mode: string, animPhase: number): Prim3D[] {
  const prims: Prim3D[] = [];

  if (scene === "molecules") {
    if (mode === "ch4") {
      const s = 1.15;
      const hs: Vec3[] = [
        [s, s, s],
        [s, -s, -s],
        [-s, s, -s],
        [-s, -s, s],
      ];
      prims.push({ kind: "sphere", p: [0, 0, 0], r: 0.44, color: "#64748b", label: "C" });
      for (const h of hs) {
        prims.push({ kind: "segment", a: [0, 0, 0], b: h, color: "#cbd5e1", width: 5 });
        prims.push({ kind: "sphere", p: h, r: 0.27, color: "#38bdf8", label: "H" });
      }
    } else if (mode === "h2o") {
      const ang = (104.5 * Math.PI) / 360;
      const d = 1.35;
      const h1: Vec3 = [Math.sin(ang) * d, Math.cos(ang) * d * 0.9, 0];
      const h2: Vec3 = [-Math.sin(ang) * d, Math.cos(ang) * d * 0.9, 0];
      const lp1: Vec3 = [0, -0.78, 0.68];
      const lp2: Vec3 = [0, -0.78, -0.68];
      prims.push({ kind: "sphere", p: [0, 0, 0], r: 0.48, color: "#ef4444", label: "O" });
      prims.push({ kind: "segment", a: [0, 0, 0], b: h1, color: "#e2e8f0", width: 5.5 });
      prims.push({ kind: "segment", a: [0, 0, 0], b: h2, color: "#e2e8f0", width: 5.5 });
      prims.push({ kind: "sphere", p: h1, r: 0.28, color: "#38bdf8", label: "H" });
      prims.push({ kind: "sphere", p: h2, r: 0.28, color: "#38bdf8", label: "H" });
      // Pares livres translúcidos
      prims.push({ kind: "segment", a: [0, 0, 0], b: lp1, color: "#fde047", width: 2.5, alpha: 0.55 });
      prims.push({ kind: "segment", a: [0, 0, 0], b: lp2, color: "#fde047", width: 2.5, alpha: 0.55 });
      prims.push({ kind: "sphere", p: lp1, r: 0.2, color: "#facc15", label: "e⁻", alpha: 0.72 });
      prims.push({ kind: "sphere", p: lp2, r: 0.2, color: "#facc15", label: "e⁻", alpha: 0.72 });
    } else if (mode === "co2") {
      const o1: Vec3 = [-1.45, 0, 0];
      const o2: Vec3 = [1.45, 0, 0];
      prims.push({ kind: "sphere", p: [0, 0, 0], r: 0.44, color: "#64748b", label: "C" });
      prims.push({ kind: "segment", a: [0, 0.1, 0], b: [-1.45, 0.1, 0], color: "#cbd5e1", width: 4 });
      prims.push({ kind: "segment", a: [0, -0.1, 0], b: [-1.45, -0.1, 0], color: "#cbd5e1", width: 4 });
      prims.push({ kind: "segment", a: [0, 0.1, 0], b: [1.45, 0.1, 0], color: "#cbd5e1", width: 4 });
      prims.push({ kind: "segment", a: [0, -0.1, 0], b: [1.45, -0.1, 0], color: "#cbd5e1", width: 4 });
      prims.push({ kind: "sphere", p: o1, r: 0.46, color: "#ef4444", label: "O" });
      prims.push({ kind: "sphere", p: o2, r: 0.46, color: "#ef4444", label: "O" });
    } else if (mode === "nh3") {
      prims.push({ kind: "sphere", p: [0, -0.25, 0], r: 0.45, color: "#6366f1", label: "N" });
      prims.push({ kind: "sphere", p: [0, -1.05, 0], r: 0.22, color: "#facc15", label: "e⁻", alpha: 0.75 });
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        const h: Vec3 = [Math.cos(a) * 1.15, 0.65, Math.sin(a) * 1.15];
        prims.push({ kind: "segment", a: [0, -0.25, 0], b: h, color: "#cbd5e1", width: 5 });
        prims.push({ kind: "sphere", p: h, r: 0.27, color: "#38bdf8", label: "H" });
      }
    } else {
      // Benzeno C6H6
      const rc = 1.05;
      const rh = 1.72;
      const cs: Vec3[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        cs.push([Math.cos(a) * rc, Math.sin(a) * rc, 0]);
      }
      for (let i = 0; i < 6; i++) {
        const next = cs[(i + 1) % 6];
        prims.push({ kind: "segment", a: cs[i], b: next, color: "#e2e8f0", width: i % 2 === 0 ? 6 : 3.5 });
        const a = (i * Math.PI) / 3;
        const h: Vec3 = [Math.cos(a) * rh, Math.sin(a) * rh, 0];
        prims.push({ kind: "segment", a: cs[i], b: h, color: "#94a3b8", width: 3 });
        prims.push({ kind: "sphere", p: cs[i], r: 0.28, color: "#64748b", label: "C" });
        prims.push({ kind: "sphere", p: h, r: 0.2, color: "#38bdf8", label: "H" });
      }
    }
    return prims;
  }

  if (scene === "virus-dna") {
    if (mode === "virus") {
      for (const [i, j, k] of ICO.faces) {
        prims.push({
          kind: "tri",
          a: ICO.verts[i],
          b: ICO.verts[j],
          c: ICO.verts[k],
          baseColor: [139, 92, 246],
          alpha: 0.88,
        });
      }
      // Espículas glicoproteicas nos 12 vértices do icosaedro
      for (const v of ICO.verts) {
        const tip: Vec3 = [v[0] * 1.42, v[1] * 1.42, v[2] * 1.42];
        prims.push({ kind: "segment", a: v, b: tip, color: "#fda4af", width: 3 });
        prims.push({ kind: "sphere", p: tip, r: 0.14, color: "#f43f5e" });
      }
    } else {
      // Dupla-Hélice de DNA 3D
      const steps = 16;
      let prev1: Vec3 | null = null;
      let prev2: Vec3 | null = null;
      const pairs: Array<[string, string, string, string]> = [
        ["A", "#34d399", "T", "#f59e0b"],
        ["C", "#38bdf8", "G", "#f472b6"],
      ];
      for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);
        const y = (t - 0.5) * 3.1;
        const ang = t * Math.PI * 2.6 + animPhase * Math.PI * 2;
        const rad = 0.85;
        const p1: Vec3 = [Math.cos(ang) * rad, y, Math.sin(ang) * rad];
        const p2: Vec3 = [Math.cos(ang + Math.PI) * rad, y, Math.sin(ang + Math.PI) * rad];
        const pair = pairs[i % 2];
        if (prev1) prims.push({ kind: "segment", a: prev1, b: p1, color: "#7dd3fc", width: 4 });
        if (prev2) prims.push({ kind: "segment", a: prev2, b: p2, color: "#c4b5fd", width: 4 });
        const mid: Vec3 = [0, y, 0];
        prims.push({ kind: "segment", a: p1, b: mid, color: pair[1], width: 3.2 });
        prims.push({ kind: "segment", a: mid, b: p2, color: pair[3], width: 3.2 });
        prims.push({ kind: "sphere", p: p1, r: 0.13, color: "#38bdf8" });
        prims.push({ kind: "sphere", p: p2, r: 0.13, color: "#a78bfa" });
        prev1 = p1;
        prev2 = p2;
      }
    }
    return prims;
  }

  if (scene === "kepler-orbit") {
    if (mode === "kepler") {
      // Sol em um dos focos da elipse
      const a = 1.65;
      const b = 1.15;
      const c = Math.sqrt(a * a - b * b);
      prims.push({ kind: "sphere", p: [-c, 0, 0], r: 0.42, color: "#f59e0b", label: "Sol" });
      const segs = 40;
      for (let i = 0; i < segs; i++) {
        const t1 = (i / segs) * Math.PI * 2;
        const t2 = ((i + 1) / segs) * Math.PI * 2;
        prims.push({
          kind: "segment",
          a: [Math.cos(t1) * a, 0, Math.sin(t1) * b],
          b: [Math.cos(t2) * a, 0, Math.sin(t2) * b],
          color: "#38bdf8",
          width: 2.2,
          alpha: 0.75,
        });
      }
      // Planeta acelerando no periélio (2ª Lei de Kepler aproximada)
      const M = animPhase * Math.PI * 2;
      const E = M + 0.55 * Math.sin(M);
      const px = Math.cos(E) * a;
      const pz = Math.sin(E) * b;
      prims.push({ kind: "segment", a: [-c, 0, 0], b: [px, 0, pz], color: "#fde047", width: 2, alpha: 0.8 });
      prims.push({ kind: "sphere", p: [px, 0, pz], r: 0.24, color: "#38bdf8", label: "T" });
    } else {
      // Ímã dipolar 3D com 6 planos de linhas de campo
      prims.push({ kind: "sphere", p: [-0.55, 0, 0], r: 0.34, color: "#ef4444", label: "N" });
      prims.push({ kind: "sphere", p: [0.55, 0, 0], r: 0.34, color: "#3b82f6", label: "S" });
      prims.push({ kind: "segment", a: [-0.55, 0, 0], b: [0.55, 0, 0], color: "#e2e8f0", width: 10 });
      for (let k = 0; k < 6; k++) {
        const phi = (k * Math.PI) / 3;
        const steps = 18;
        let prev: Vec3 | null = null;
        for (let i = 0; i <= steps; i++) {
          const th = (i / steps) * Math.PI;
          const r = 1.65 * Math.sin(th) * Math.sin(th) + 0.38;
          const x = -Math.cos(th) * r * 0.9;
          const rad = Math.sin(th) * r * 0.8;
          const pt: Vec3 = [x, Math.cos(phi) * rad, Math.sin(phi) * rad];
          if (prev) {
            prims.push({ kind: "segment", a: prev, b: pt, color: "#38bdf8", width: 1.8, alpha: 0.72 });
          }
          prev = pt;
        }
      }
    }
    return prims;
  }

  // earth-layers
  if (mode === "interior") {
    // Camadas concêntricas em corte 3D + grade de meridianos/paralelos da crosta
    const rings = 8;
    const rad = 1.38;
    for (let k = 0; k < rings; k++) {
      const phi = (k * Math.PI) / rings;
      let prev: Vec3 | null = null;
      for (let i = 0; i <= 20; i++) {
        const th = (i / 20) * Math.PI;
        const pt: Vec3 = [
          Math.sin(th) * Math.cos(phi) * rad,
          Math.cos(th) * rad,
          Math.sin(th) * Math.sin(phi) * rad,
        ];
        if (prev) prims.push({ kind: "segment", a: prev, b: pt, color: "#38bdf8", width: 1.4, alpha: 0.42 });
        prev = pt;
      }
    }
    // Esferas internas concêntricas
    prims.push({ kind: "sphere", p: [0, 0, 0], r: 1.08, color: "#ea580c", alpha: 0.32 });
    prims.push({ kind: "sphere", p: [0, 0, 0], r: 0.68, color: "#f59e0b", alpha: 0.55 });
    prims.push({ kind: "sphere", p: [0, 0, 0], r: 0.36, color: "#fef08a", label: "Fe/Ni" });
    // Marcadores orbitais das camadas
    prims.push({ kind: "sphere", p: [1.38, 0.25, 0], r: 0.14, color: "#10b981", label: "C" });
    prims.push({ kind: "sphere", p: [0.95, -0.5, 0.45], r: 0.13, color: "#f97316", label: "M" });
  } else {
    // Globo + anéis das 5 camadas da atmosfera (Troposfera -> Exosfera)
    prims.push({ kind: "sphere", p: [0, 0, 0], r: 0.62, color: "#0284c7", label: "Terra" });
    const shells: Array<{ r: number; color: string; tag: string }> = [
      { r: 0.82, color: "#38bdf8", tag: "Trop" },
      { r: 1.05, color: "#34d399", tag: "O₃" },
      { r: 1.28, color: "#a78bfa", tag: "Meso" },
      { r: 1.52, color: "#f59e0b", tag: "Termo" },
      { r: 1.78, color: "#f472b6", tag: "Exo" },
    ];
    shells.forEach((sh, idx) => {
      const segs = 28;
      for (let i = 0; i < segs; i++) {
        const a1 = (i / segs) * Math.PI * 2;
        const a2 = ((i + 1) / segs) * Math.PI * 2;
        prims.push({
          kind: "segment",
          a: [Math.cos(a1) * sh.r, Math.sin(a1) * sh.r * 0.25, Math.sin(a1) * sh.r],
          b: [Math.cos(a2) * sh.r, Math.sin(a2) * sh.r * 0.25, Math.sin(a2) * sh.r],
          color: sh.color,
          width: 2,
          alpha: 0.72,
        });
      }
      const satA = animPhase * Math.PI * 2 + idx * 1.25;
      prims.push({
        kind: "sphere",
        p: [Math.cos(satA) * sh.r, Math.sin(satA) * sh.r * 0.25, Math.sin(satA) * sh.r],
        r: 0.11,
        color: sh.color,
        label: sh.tag,
      });
    });
  }
  return prims;
}

export function Interactive3DLab({
  scene,
  className = "",
}: {
  scene: Scene3DId;
  className?: string;
}): ReactNode {
  const meta = SCENE_META[scene];
  const [mode, setMode] = useState(meta.modes[0].id);
  const [playing, setPlaying] = useState(false); // Sempre inicia PAUSADO por padrão!
  const [yaw, setYaw] = useState(0.55);
  const [pitch, setPitch] = useState(0.35);
  const [zoom, setZoom] = useState(1);
  const [phase, setPhase] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  useEffect(() => {
    setMode(SCENE_META[scene].modes[0].id);
  }, [scene]);

  useEffect(() => {
    if (!playing) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setYaw((y) => y + dt * 0.65);
      setPhase((p) => (p + dt * 0.16) % 1);
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 520;
    const h = 270;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fundo espacial profundo
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 18, w * 0.5, h * 0.5, w * 0.62);
    bg.addColorStop(0, "#132138");
    bg.addColorStop(1, "#080e1a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Grade de horizonte 3D sutil
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 26; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 22; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const fov = 330 * zoom;
    const camZ = 4.6;
    const project = (p: Vec3) => {
      const z = p[2] + camZ;
      const scale = fov / Math.max(0.8, z);
      return { x: w / 2 + p[0] * scale, y: h / 2 + p[1] * scale, scale, z };
    };

    const prims = buildScenePrimitives(scene, mode, phase);
    type DrawItem = { z: number; draw: () => void };
    const queue: DrawItem[] = [];

    for (const pr of prims) {
      if (pr.kind === "segment") {
        const ra = rotatePoint(pr.a, yaw, pitch);
        const rb = rotatePoint(pr.b, yaw, pitch);
        const pa = project(ra);
        const pb = project(rb);
        const zAvg = (pa.z + pb.z) / 2;
        queue.push({
          z: zAvg,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = pr.alpha ?? 0.92;
            ctx.strokeStyle = pr.color;
            ctx.lineWidth = Math.max(1, pr.width * (pa.scale / 85));
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.stroke();
            ctx.restore();
          },
        });
      } else if (pr.kind === "tri") {
        const ra = rotatePoint(pr.a, yaw, pitch);
        const rb = rotatePoint(pr.b, yaw, pitch);
        const rc = rotatePoint(pr.c, yaw, pitch);
        const ux = rb[0] - ra[0], uy = rb[1] - ra[1], uz = rb[2] - ra[2];
        const vx = rc[0] - ra[0], vy = rc[1] - ra[1], vz = rc[2] - ra[2];
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        // Iluminação Lambertiana 3D
        const light = Math.max(0.22, Math.abs((-nx * 0.4 - ny * 0.55 - nz * 0.72) / nLen));
        const pa = project(ra);
        const pb = project(rb);
        const pc = project(rc);
        const zAvg = (pa.z + pb.z + pc.z) / 3;
        queue.push({
          z: zAvg,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = pr.alpha ?? 0.85;
            const [r, g, b] = pr.baseColor;
            ctx.fillStyle = `rgb(${Math.round(r * light)}, ${Math.round(g * light)}, ${Math.round(b * light)})`;
            ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.lineTo(pc.x, pc.y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          },
        });
      } else {
        const rp = rotatePoint(pr.p, yaw, pitch);
        const pp = project(rp);
        const radPx = Math.max(3, pr.r * pp.scale);
        queue.push({
          z: pp.z,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = pr.alpha ?? 1;
            const grad = ctx.createRadialGradient(
              pp.x - radPx * 0.32,
              pp.y - radPx * 0.32,
              radPx * 0.1,
              pp.x,
              pp.y,
              radPx,
            );
            grad.addColorStop(0, "#ffffff");
            grad.addColorStop(0.28, pr.color);
            grad.addColorStop(1, "#0f172a");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pp.x, pp.y, radPx, 0, Math.PI * 2);
            ctx.fill();
            if (pr.label && radPx >= 11) {
              ctx.globalAlpha = 1;
              ctx.fillStyle = "#f8fafc";
              ctx.font = `700 ${Math.min(13, Math.max(9, Math.round(radPx * 0.65)))}px Inter, system-ui, sans-serif`;
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(pr.label, pp.x, pp.y);
            }
            ctx.restore();
          },
        });
      }
    }

    // Painter's algorithm (fundo → frente)
    queue.sort((a, b) => b.z - a.z);
    for (const item of queue) item.draw();

    // Selo discreto no canto do canvas
    ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
    ctx.font = "600 10.5px Inter, system-ui, sans-serif";
    ctx.fillText("Arraste para girar 360° em 3D", 14, h - 12);
  }, [scene, mode, yaw, pitch, zoom, phase]);

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    setYaw((y) => y + dx * 0.012);
    setPitch((p) => Math.max(-1.45, Math.min(1.45, p + dy * 0.012)));
  };

  const onPointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
  };

  const activeModeMeta = meta.modes.find((m) => m.id === mode) ?? meta.modes[0];

  return (
    <figure
      className={`lab-dark-surface my-5 overflow-hidden rounded-2xl border border-sky-400/35 bg-[#080e1a] p-4 shadow-card sm:p-5 ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#bae6fd]">
            <Box size={13} aria-hidden="true" />
            {meta.tag}
          </div>
          <h4 className="mt-0.5 font-display text-base font-semibold text-white">{meta.title}</h4>
          <p className="mt-0.5 text-xs text-slate-300">{meta.subtitle}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
            aria-label="Aproximar modelo 3D"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
          >
            <ZoomIn size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            aria-label="Afastar modelo 3D"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
          >
            <ZoomOut size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setYaw(0.55);
              setPitch(0.35);
              setZoom(1);
            }}
            aria-label="Resetar ângulo 3D"
            className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-sky-400/45 bg-sky-500/15 px-3 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25 focus-visible:outline-none focus-visible:shadow-focus"
          >
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            {playing ? "Pausar" : "Girar 3D"}
          </button>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {meta.modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              mode === m.id
                ? "border-sky-400/65 bg-sky-500/20 text-sky-100"
                : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label={`Modelo 3D interativo: ${activeModeMeta.label}`}
        className="w-full cursor-grab touch-none rounded-xl border border-white/10 active:cursor-grabbing"
        style={{ aspectRatio: "520 / 270" }}
      />

      <figcaption className="mt-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs leading-relaxed text-slate-200">
        <strong className="text-sky-300">{activeModeMeta.label}:</strong> {activeModeMeta.caption}
      </figcaption>
    </figure>
  );
}
