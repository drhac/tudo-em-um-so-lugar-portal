"use client";

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  RefreshCw,
} from "lucide-react";

/**
 * Motor 3D SVG leve e sem dependências externas para sólidos geométricos.
 * Suporta: prism, pyramid, cylinder, cone e sphere.
 * Inclui projeção 3D com iluminação direcional (Lambert), ordenação de profundidade
 * (Painter's algorithm), modo Raio-X (arestas internas + altura h / raio r),
 * chão com grade em perspectiva e auto-rotação suave (respeitando prefers-reduced-motion).
 */
export type SolidKind = "prism" | "pyramid" | "cylinder" | "cone" | "sphere";
export type Solid3DProps = {
  solid: SolidKind;
  dimensions?: {
    width?: number;
    depth?: number;
    height?: number;
    radius?: number;
    sides?: number;
  };
  className?: string;
  label?: string;
};

type Vec3 = [number, number, number];

const titles: Record<SolidKind, string> = {
  prism: "Prisma quadrangular",
  pyramid: "Pirâmide quadrangular",
  cylinder: "Cilindro circular reto",
  cone: "Cone circular reto",
  sphere: "Esfera",
};

const LIGHT_DIR: Vec3 = [0.42, -0.52, 0.74];

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function Solid3D({
  solid,
  dimensions = {},
  className = "",
  label,
}: Solid3DProps) {
  const id = useId();
  const [rotation, setRotation] = useState({ x: -22, y: 32 });
  const [autoSpin, setAutoSpin] = useState(false);
  const [xray, setXray] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const reduceMotionRef = useRef(false);

  const { radius = 2, height = 4, width = 3, depth = width } = dimensions;
  const title = label ?? titles[solid];

  // Ativa auto-rotação gentil por padrão se o usuário não preferir movimento reduzido.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduceMotionRef.current = mq.matches;
    if (!mq.matches) setAutoSpin(true);
    const onChange = () => {
      reduceMotionRef.current = mq.matches;
      if (mq.matches) setAutoSpin(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!autoSpin || dragging || reduceMotionRef.current) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      setRotation((prev) => ({
        x: prev.x,
        y: (prev.y + dt * 0.022) % 360,
      }));
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [autoSpin, dragging]);

  const adjust = (dx: number, dy: number) => {
    setAutoSpin(false);
    setRotation((r) => ({
      x: Math.max(-68, Math.min(68, r.x + dx)),
      y: (r.y + dy + 360) % 360,
    }));
  };

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragRef.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setRotation((r) => ({
      x: Math.max(-68, Math.min(68, r.x + dy * 0.55)),
      y: (r.y + dx * 0.55 + 360) % 360,
    }));
    dragRef.current = { x: e.clientX, y: e.clientY };
  };

  const endDrag = () => {
    dragRef.current = null;
    setDragging(false);
  };

  // Escala dinâmica controlada para manter qualquer dimensão legível e proporcional
  const maxExtent =
    solid === "sphere"
      ? Math.max(radius * 2, 5)
      : solid === "cylinder" || solid === "cone"
        ? Math.max(radius * 2, height, 6)
        : Math.max(width, depth, height, 5);
  const scale = Math.min(13.5, Math.max(6.8, 86 / maxExtent));

  const yaw = (rotation.y * Math.PI) / 180;
  const pitch = (rotation.x * Math.PI) / 180;
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  const transform = (p: Vec3): Vec3 => {
    const x1 = p[0] * cy - p[1] * sy;
    const y1 = p[0] * sy + p[1] * cy;
    const z1 = p[2];
    const y2 = y1 * cp - z1 * sp;
    const z2 = y1 * sp + z1 * cp;
    return [x1, y2, z2];
  };

  const projectVec = (p: Vec3): { x: number; y: number; depth: number } => {
    const t = transform(p);
    // Projeção com leve perspectiva para sensação real de profundidade
    const persp = 1 / (1 - t[1] * 0.012);
    return {
      x: 150 + t[0] * scale * persp,
      y: 112 - t[2] * scale * persp,
      depth: t[1],
    };
  };

  const ptStr = (p: Vec3) => {
    const q = projectVec(p);
    return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  };

  // Grade sutil no plano da base
  const floorZ = solid === "sphere" ? -radius - 0.6 : -height / 2 - 0.05;
  const gridHalf = Math.max(4.5, maxExtent * 0.68);
  const gridStep = gridHalf / 2;
  const gridLines: ReactNode[] = [];
  for (let i = -2; i <= 2; i++) {
    const v = i * gridStep;
    const a1 = projectVec([v, -gridHalf, floorZ]);
    const a2 = projectVec([v, gridHalf, floorZ]);
    const b1 = projectVec([-gridHalf, v, floorZ]);
    const b2 = projectVec([gridHalf, v, floorZ]);
    gridLines.push(
      <line
        key={`gx-${i}`}
        x1={a1.x}
        y1={a1.y}
        x2={a2.x}
        y2={a2.y}
        stroke="rgba(56, 189, 248, 0.12)"
        strokeWidth="1"
      />,
      <line
        key={`gy-${i}`}
        x1={b1.x}
        y1={b1.y}
        x2={b2.x}
        y2={b2.y}
        stroke="rgba(56, 189, 248, 0.12)"
        strokeWidth="1"
      />,
    );
  }

  // Sombra suave projetada na base
  const shadowCenter = projectVec([0, 0, floorZ]);
  const shadowRx = (solid === "prism" || solid === "pyramid" ? width * 0.62 : radius * 0.95) * scale;
  const shadowRy = Math.max(6, shadowRx * Math.abs(Math.sin(pitch)) * 0.65);

  const elements: ReactNode[] = [];

  if (solid === "sphere") {
    const r = radius;
    const center = projectVec([0, 0, 0]);
    const rPx = r * scale;

    const curvePath = (pts: Vec3[]) =>
      `M${pts.map(ptStr).join(" L")}`;

    const equator = Array.from({ length: 65 }, (_, i) => {
      const a = (i / 64) * Math.PI * 2;
      return [r * Math.cos(a), r * Math.sin(a), 0] as Vec3;
    });
    const meridianA = Array.from({ length: 65 }, (_, i) => {
      const a = (i / 64) * Math.PI * 2;
      return [r * Math.cos(a), 0, r * Math.sin(a)] as Vec3;
    });
    const meridianB = Array.from({ length: 65 }, (_, i) => {
      const a = (i / 64) * Math.PI * 2;
      return [0, r * Math.cos(a), r * Math.sin(a)] as Vec3;
    });

    const pRadius = projectVec([r, 0, 0]);

    elements.push(
      <g key="sphere">
        <circle
          cx={center.x}
          cy={center.y}
          r={rPx}
          fill={xray ? `url(#${id}-sphere-xray)` : `url(#${id}-sphere)`}
          stroke="#38BDF8"
          strokeWidth="2"
        />
        <path
          d={curvePath(equator)}
          fill="none"
          stroke="#7DD3FC"
          strokeWidth="1.4"
          strokeOpacity="0.72"
        />
        <path
          d={curvePath(meridianA)}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="1.15"
          strokeOpacity="0.45"
          strokeDasharray="3 3"
        />
        <path
          d={curvePath(meridianB)}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="1.15"
          strokeOpacity="0.35"
          strokeDasharray="3 3"
        />
        {/* Vetor do raio r */}
        <line
          x1={center.x}
          y1={center.y}
          x2={pRadius.x}
          y2={pRadius.y}
          stroke="#FDE68A"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <circle cx={center.x} cy={center.y} r="3.2" fill="#FDE68A" stroke="#090C12" strokeWidth="1.5" />
        <circle cx={pRadius.x} cy={pRadius.y} r="3.2" fill="#38BDF8" stroke="#090C12" strokeWidth="1.5" />
        <text
          x={(center.x + pRadius.x) / 2}
          y={(center.y + pRadius.y) / 2 - 7}
          textAnchor="middle"
          className="fill-[#FDE68A] text-[11px] font-semibold"
        >
          r = {radius}
        </text>
      </g>,
    );
  } else if (solid === "cylinder" || solid === "cone") {
    const r = radius;
    const h = height;
    const segments = 32;
    const ring = (z: number) =>
      Array.from({ length: segments }, (_, i) => {
        const a = (i / segments) * Math.PI * 2;
        return [r * Math.cos(a), r * Math.sin(a), z] as Vec3;
      });
    const bottom = ring(-h / 2);
    const top = ring(h / 2);
    const apex: Vec3 = [0, 0, h / 2];

    type Face = {
      key: string;
      pts: Vec3[];
      depth: number;
      intensity: number;
      isCap?: boolean;
    };
    const faces: Face[] = [];

    for (let i = 0; i < segments; i++) {
      const next = (i + 1) % segments;
      const pts: Vec3[] =
        solid === "cylinder"
          ? [bottom[i], bottom[next], top[next], top[i]]
          : [bottom[i], bottom[next], apex];
      const tPts = pts.map(transform);
      const n = normalize(cross3(sub(tPts[1], tPts[0]), sub(tPts[2], tPts[0])));
      const avgDepth = tPts.reduce((acc, p) => acc + p[1], 0) / tPts.length;
      const lit = Math.max(0.18, Math.min(1, 0.35 + dot(n, LIGHT_DIR) * 0.65));
      faces.push({ key: `lat-${i}`, pts, depth: avgDepth, intensity: lit });
    }

    // Tampa superior (cilindro) e base
    const bottomT = bottom.map(transform);
    faces.push({
      key: "base",
      pts: bottom,
      depth: bottomT.reduce((a, p) => a + p[1], 0) / bottomT.length - 0.02,
      intensity: 0.32,
      isCap: true,
    });
    if (solid === "cylinder") {
      const topT = top.map(transform);
      faces.push({
        key: "top",
        pts: top,
        depth: topT.reduce((a, p) => a + p[1], 0) / topT.length + 0.02,
        intensity: 0.78,
        isCap: true,
      });
    }

    faces.sort((a, b) => a.depth - b.depth);

    const closedPath = (v: Vec3[]) => `M${v.map(ptStr).join(" L")} Z`;
    const pBottomCenter = projectVec([0, 0, -h / 2]);
    const pTopCenter = projectVec([0, 0, h / 2]);
    const pRim = projectVec([r, 0, -h / 2]);

    elements.push(
      <g key={solid}>
        {faces.map((face) => {
          const alpha = xray
            ? face.isCap
              ? 0.14
              : 0.1
            : face.isCap
              ? 0.34
              : 0.16 + face.intensity * 0.42;
          return (
            <polygon
              key={face.key}
              points={face.pts.map(ptStr).join(" ")}
              fill={`rgba(14, 165, 233, ${alpha.toFixed(3)})`}
              stroke={
                face.isCap
                  ? "rgba(125, 211, 252, 0.85)"
                  : xray
                    ? "rgba(56, 189, 248, 0.18)"
                    : "rgba(14, 165, 233, 0.08)"
              }
              strokeWidth={face.isCap ? 1.5 : 0.6}
              strokeLinejoin="round"
            />
          );
        })}

        {/* Contornos nítidos da base e topo */}
        <path
          d={closedPath(bottom)}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="1.6"
          strokeOpacity="0.85"
        />
        {solid === "cylinder" && (
          <path
            d={closedPath(top)}
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="1.7"
          />
        )}

        {/* Eixo interno de altura h e raio r */}
        <line
          x1={pBottomCenter.x}
          y1={pBottomCenter.y}
          x2={pTopCenter.x}
          y2={pTopCenter.y}
          stroke="#FDE68A"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        <line
          x1={pBottomCenter.x}
          y1={pBottomCenter.y}
          x2={pRim.x}
          y2={pRim.y}
          stroke="#A7F3D0"
          strokeWidth="1.8"
          strokeDasharray="3 3"
        />
        <circle cx={pBottomCenter.x} cy={pBottomCenter.y} r="2.8" fill="#FDE68A" />
        <circle cx={pTopCenter.x} cy={pTopCenter.y} r="3" fill="#FDE68A" />
        <text
          x={pBottomCenter.x + 8}
          y={(pBottomCenter.y + pTopCenter.y) / 2}
          className="fill-[#FDE68A] text-[11px] font-semibold"
        >
          h={height}
        </text>
        <text
          x={(pBottomCenter.x + pRim.x) / 2}
          y={(pBottomCenter.y + pRim.y) / 2 + 13}
          textAnchor="middle"
          className="fill-[#A7F3D0] text-[11px] font-semibold"
        >
          r={radius}
        </text>
      </g>,
    );
  } else {
    // Prisma ou Pirâmide com ordenação de profundidade real + iluminação por face
    const h = height;
    const w2 = width / 2;
    const d2 = depth / 2;
    const base: Vec3[] = [
      [-w2, -d2, -h / 2],
      [w2, -d2, -h / 2],
      [w2, d2, -h / 2],
      [-w2, d2, -h / 2],
    ];
    const upper: Vec3[] | null =
      solid === "prism" ? base.map(([x, y]) => [x, y, h / 2]) : null;
    const apex: Vec3 = [0, 0, h / 2];

    type PolyFace = {
      key: string;
      pts: Vec3[];
      depth: number;
      intensity: number;
      front: boolean;
    };

    const rawFaces: { key: string; pts: Vec3[] }[] = [
      { key: "base", pts: [...base].reverse() },
    ];
    if (upper) {
      rawFaces.push({ key: "top", pts: upper });
      for (let i = 0; i < 4; i++) {
        const next = (i + 1) % 4;
        rawFaces.push({
          key: `side-${i}`,
          pts: [base[i], base[next], upper[next], upper[i]],
        });
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const next = (i + 1) % 4;
        rawFaces.push({
          key: `side-${i}`,
          pts: [base[i], base[next], apex],
        });
      }
    }

    const computed: PolyFace[] = rawFaces.map((f) => {
      const tPts = f.pts.map(transform);
      const n = normalize(cross3(sub(tPts[1], tPts[0]), sub(tPts[2], tPts[0])));
      const avgDepth = tPts.reduce((acc, p) => acc + p[1], 0) / tPts.length;
      const front = n[1] > 0;
      const lit = Math.max(0.22, Math.min(1, 0.34 + Math.abs(dot(n, LIGHT_DIR)) * 0.66));
      return { ...f, depth: avgDepth, intensity: lit, front };
    });

    computed.sort((a, b) => a.depth - b.depth);

    const pBaseCenter = projectVec([0, 0, -h / 2]);
    const pTopCenter = projectVec([0, 0, h / 2]);
    const pEdgeMid = projectVec([0, -d2, -h / 2]);

    elements.push(
      <g key={solid}>
        {computed.map((face) => {
          const fillAlpha = xray
            ? 0.09
            : face.front
              ? 0.16 + face.intensity * 0.34
              : 0.08;
          return (
            <polygon
              key={face.key}
              points={face.pts.map(ptStr).join(" ")}
              fill={`rgba(14, 165, 233, ${fillAlpha.toFixed(3)})`}
              stroke={face.front || xray ? "#38BDF8" : "rgba(56, 189, 248, 0.45)"}
              strokeWidth={face.front ? 1.85 : 1.15}
              strokeDasharray={face.front ? undefined : "4 3"}
              strokeLinejoin="round"
            />
          );
        })}

        {/* Altura interna h */}
        <line
          x1={pBaseCenter.x}
          y1={pBaseCenter.y}
          x2={pTopCenter.x}
          y2={pTopCenter.y}
          stroke="#FDE68A"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        <circle cx={pBaseCenter.x} cy={pBaseCenter.y} r="2.8" fill="#FDE68A" />
        <circle cx={pTopCenter.x} cy={pTopCenter.y} r="3.2" fill="#BAE6FD" stroke="#090C12" strokeWidth="1.2" />
        <text
          x={pBaseCenter.x + 8}
          y={(pBaseCenter.y + pTopCenter.y) / 2}
          className="fill-[#FDE68A] text-[11px] font-semibold"
        >
          h={height}
        </text>
        <text
          x={pEdgeMid.x}
          y={pEdgeMid.y + 15}
          textAnchor="middle"
          className="fill-[#A7F3D0] text-[11px] font-semibold"
        >
          s={width}
        </text>
      </g>,
    );
  }

  return (
    <div
      aria-labelledby={`${id}-title`}
      className={`relative overflow-hidden rounded-2xl border border-line-strong bg-[#090C12] p-3.5 shadow-card ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-exatas/60 to-transparent"
      />
      <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
        <span
          id={`${id}-title`}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#BAE6FD]"
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-exatas shadow-[0_0_8px_rgba(14,165,233,0.9)]"
          />
          {title} · 3D interativo
        </span>
        <span className="font-mono text-[11px] tabular-nums text-text-muted">
          {Math.round(rotation.y)}° / {Math.round(rotation.x)}°
        </span>
      </div>

      <svg
        viewBox="0 0 300 220"
        role="img"
        aria-label={`${title}. Arraste para girar em 3D ou use os controles de rotação.`}
        className={`mx-auto block w-full max-w-[23rem] touch-none select-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <title>{title}</title>
        <desc>
          Sólido geométrico interativo em projeção 3D com iluminação direcional e modo Raio-X.
        </desc>
        <defs>
          <radialGradient id={`${id}-glow`} cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#090C12" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-sphere`} cx="32%" cy="26%" r="72%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.72" />
            <stop offset="36%" stopColor="#0EA5E9" stopOpacity="0.42" />
            <stop offset="78%" stopColor="#0369A1" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#090C12" stopOpacity="0.92" />
          </radialGradient>
          <radialGradient id={`${id}-sphere-xray`} cx="36%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.06" />
          </radialGradient>
          <radialGradient id={`${id}-shadow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#090C12" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="300" height="220" fill={`url(#${id}-glow)`} />
        <g aria-hidden="true">{gridLines}</g>
        <ellipse
          cx={shadowCenter.x}
          cy={shadowCenter.y}
          rx={Math.max(12, shadowRx)}
          ry={shadowRy}
          fill={`url(#${id}-shadow)`}
        />
        {elements}
      </svg>

      <div
        className="mt-2 flex flex-wrap items-center justify-center gap-1.5 border-t border-line/70 pt-2.5"
        aria-label="Controles do sólido 3D"
      >
        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          aria-pressed={autoSpin}
          className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96] ${
            autoSpin
              ? "border-exatas/50 bg-exatas/15 text-[#BAE6FD]"
              : "border-line-strong bg-surface text-text-soft hover:bg-surface-2 hover:text-text"
          }`}
        >
          {autoSpin ? (
            <>
              <Pause size={13} aria-hidden="true" /> Pausar
            </>
          ) : (
            <>
              <Play size={13} aria-hidden="true" /> Girar
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setXray((v) => !v)}
          aria-pressed={xray}
          className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96] ${
            xray
              ? "border-humanas/50 bg-humanas/15 text-[#C4B5FD]"
              : "border-line-strong bg-surface text-text-soft hover:bg-surface-2 hover:text-text"
          }`}
        >
          {xray ? (
            <>
              <EyeOff size={13} aria-hidden="true" /> Sólido
            </>
          ) : (
            <>
              <Eye size={13} aria-hidden="true" /> Raio-X
            </>
          )}
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => adjust(0, -18)}
            aria-label="Girar para a esquerda"
            className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-text-soft transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.95]"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => adjust(-14, 0)}
            aria-label="Inclinar para cima"
            className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-text-soft transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.95]"
          >
            <ArrowUp size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => adjust(14, 0)}
            aria-label="Inclinar para baixo"
            className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-text-soft transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.95]"
          >
            <ArrowDown size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => adjust(0, 18)}
            aria-label="Girar para a direita"
            className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-text-soft transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.95]"
          >
            <RotateCw size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setRotation({ x: -22, y: 32 })}
            aria-label="Redefinir ângulo do sólido"
            title="Redefinir orientação"
            className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-text-soft transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.95]"
          >
            <RefreshCw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Orientação: {Math.round(rotation.y)} graus na horizontal, {Math.round(rotation.x)} graus na vertical.
      </p>
    </div>
  );
}
