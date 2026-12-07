"use client";

import { useEffect, useRef } from "react";

type GlyphPoint = {
  x: number;
  y: number;
  z: number;
  colPhase: number;
  speed: number;
  seed: number;
  kind: "omega" | "ring";
  ringAngle?: number;
};

const DIGITS = "012345678901013609874521";

function buildOmegaCloud(): GlyphPoint[] {
  const pts: GlyphPoint[] = [];
  let idx = 0;

  const pushPoint = (
    x: number,
    y: number,
    z: number,
    kind: "omega" | "ring" = "omega",
    ringAngle?: number,
  ) => {
    const colBucket = Math.round((x + 1) * 9);
    pts.push({
      x,
      y,
      z,
      colPhase: (colBucket * 0.73 + idx * 0.09) % 6.283,
      speed: 2.6 + ((idx * 37) % 13) * 0.14,
      seed: (idx * 17 + 5) % DIGITS.length,
      kind,
      ringAngle,
    });
    idx += 1;
  };

  // 1. Upper circular horseshoe arch of Greek capital Omega (Ω)
  // Canvas coords: y negative = top, y positive = bottom
  // Sweep from bottom-left opening (128°) over top (270°) to bottom-right opening (412° / 52°)
  const cx = 0;
  const cy = -0.14;
  const startRad = (128 * Math.PI) / 180;
  const endRad = (412 * Math.PI) / 180;
  const archStrands = [
    { r: 0.49, steps: 32, zLayers: [-0.08, 0.08] },
    { r: 0.56, steps: 42, zLayers: [-0.13, 0, 0.13] },
    { r: 0.63, steps: 32, zLayers: [-0.07, 0.07] },
  ];

  for (const strand of archStrands) {
    for (let i = 0; i <= strand.steps; i++) {
      const u = i / strand.steps;
      const a = startRad + (endRad - startRad) * u;
      const x = cx + Math.cos(a) * strand.r;
      const y = cy + Math.sin(a) * strand.r;
      const z = strand.zLayers[i % strand.zLayers.length];
      pushPoint(x, y, z, "omega");
    }
  }

  // 2. Descending stems connecting horseshoe gap to serif feet
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      const x = side * (0.35 - u * 0.02);
      const y = 0.28 + u * 0.34;
      pushPoint(x, y, i % 2 === 0 ? -0.09 : 0.09, "omega");
      pushPoint(x + side * 0.055, y, 0, "omega");
    }
  }

  // 3. Classic horizontal serif feet at base (y = 0.62)
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      const x = side * (0.25 + u * 0.5);
      const y = 0.62;
      pushPoint(x, y, i % 2 === 0 ? -0.1 : 0.1, "omega");
      if (i % 2 === 0) {
        pushPoint(x, y - 0.06, 0, "omega");
      }
    }
    // Small upward serif tips at outer ends of the feet
    pushPoint(side * 0.75, 0.53, 0, "omega");
    pushPoint(side * 0.75, 0.57, 0.06, "omega");
  }

  // 4. Outer 360° orbital numeric ring
  const ringCount = 24;
  for (let i = 0; i < ringCount; i++) {
    const a = (i / ringCount) * Math.PI * 2;
    pushPoint(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9, "ring", a);
  }

  return pts;
}

export function OmegaMatrixEmblem() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const SIZE = 88;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const points = buildOmegaCloud();
    const rainCols = Array.from({ length: 9 }, (_, i) => ({
      x: 8 + i * 9,
      offset: (i * 19) % 88,
      speed: 22 + (i % 4) * 9,
      seed: (i * 7 + 3) % DIGITS.length,
    }));

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let visible = true;
    let startTs = 0;

    const drawFrame = (elapsedSec: number) => {
      ctx.clearRect(0, 0, SIZE, SIZE);

      // Subtle warm golden-yellow radial aura inside obsidian medallion
      const grad = ctx.createRadialGradient(SIZE / 2, SIZE / 2, 4, SIZE / 2, SIZE / 2, 42);
      grad.addColorStop(0, "rgba(250, 204, 21, 0.22)");
      grad.addColorStop(0.55, "rgba(234, 179, 8, 0.08)");
      grad.addColorStop(1, "rgba(8, 10, 15, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, SIZE, SIZE);

      // Faint cascading yellow Anonymous/Matrix rain columns in background
      ctx.font = '600 7px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const col of rainCols) {
        const headY = (col.offset + elapsedSec * col.speed) % (SIZE + 20) - 10;
        for (let k = 0; k < 4; k++) {
          const y = headY - k * 9;
          if (y < 4 || y > SIZE - 4) continue;
          const charIdx =
            (col.seed + k + Math.floor(elapsedSec * 7 + col.offset)) % DIGITS.length;
          const alpha = k === 0 ? 0.24 : Math.max(0.05, 0.16 - k * 0.035);
          ctx.fillStyle = `rgba(250, 204, 21, ${alpha.toFixed(3)})`;
          ctx.fillText(DIGITS[charIdx], col.x, y);
        }
      }

      // 360° Y-axis rotation for the 3D Omega symbol
      const rotY = (elapsedSec * 0.92) % (Math.PI * 2);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const tiltX = 0.16;
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);

      // Counter-rotating subtle equatorial 360° degree ring
      const ringRot = -(elapsedSec * 0.55) % (Math.PI * 2);
      const cosR = Math.cos(ringRot);
      const sinR = Math.sin(ringRot);

      const projected: Array<{
        sx: number;
        sy: number;
        zDepth: number;
        scale: number;
        glyph: string;
        pulse: number;
        kind: "omega" | "ring";
      }> = [];

      const fov = 3.1;
      const radiusPx = 33;

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        let x1: number;
        let y1: number;
        let z1: number;

        if (p.kind === "ring") {
          const rx = p.x * cosR - p.z * sinR;
          const rz = p.x * sinR + p.z * cosR;
          // Tilt ring slightly so it orbits cleanly around Omega
          x1 = rx;
          y1 = p.y * 0.92 - rz * 0.32 + 0.08;
          z1 = p.y * 0.32 + rz * 0.92;
        } else {
          const rx = p.x * cosY - p.z * sinY;
          const rz = p.x * sinY + p.z * cosY;
          x1 = rx;
          y1 = p.y * cosX - rz * sinX;
          z1 = p.y * sinX + rz * cosX;
        }

        const scale = fov / (fov + z1 + 0.35);
        const sx = SIZE / 2 + x1 * radiusPx * scale;
        const sy = SIZE / 2 + y1 * radiusPx * scale + 2;

        // Vertical Matrix wave flowing downward across the rotating Omega
        const wave = Math.sin(elapsedSec * p.speed - p.y * 4.6 + p.colPhase);
        const tick = Math.floor(elapsedSec * (p.kind === "ring" ? 4.5 : 8.5) + p.seed + p.y * 3);
        const glyph =
          p.kind === "omega" && wave > 0.95 && i % 9 === 0
            ? "Ω"
            : DIGITS[((tick % DIGITS.length) + DIGITS.length) % DIGITS.length];

        projected.push({
          sx,
          sy,
          zDepth: z1,
          scale,
          glyph,
          pulse: (wave + 1) * 0.5,
          kind: p.kind,
        });
      }

      // Sort back-to-front so foreground yellow digits cleanly overlap background digits
      projected.sort((a, b) => b.zDepth - a.zDepth);

      for (let i = 0; i < projected.length; i++) {
        const item = projected[i];
        const depthFactor = Math.min(1, Math.max(0.25, (1.15 - item.zDepth) / 1.8));

        if (item.kind === "ring") {
          const ringAlpha = (0.14 + depthFactor * 0.26).toFixed(3);
          ctx.shadowBlur = 0;
          ctx.font = `600 ${(5.6 * item.scale).toFixed(1)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
          ctx.fillStyle = `rgba(250, 204, 21, ${ringAlpha})`;
          ctx.fillText(item.glyph, item.sx, item.sy);
          continue;
        }

        const fontSize = Math.max(6.2, Math.min(9.8, 7.8 * item.scale));
        ctx.font = `700 ${fontSize.toFixed(1)}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

        if (item.pulse > 0.84 && depthFactor > 0.55) {
          // Bright luminous yellow-white phosphor spark (Anonymous/Matrix stream head)
          ctx.shadowColor = "rgba(250, 204, 21, 0.95)";
          ctx.shadowBlur = 6;
          ctx.fillStyle = `rgba(254, 249, 195, ${(0.88 * depthFactor + 0.12).toFixed(3)})`;
        } else if (depthFactor > 0.52) {
          // Vivid golden yellow core
          ctx.shadowColor = "rgba(234, 179, 8, 0.55)";
          ctx.shadowBlur = 3;
          ctx.fillStyle = `rgba(250, 204, 21, ${(0.55 + depthFactor * 0.43).toFixed(3)})`;
        } else {
          // Back-facing deeper amber-yellow for 3D depth separation
          ctx.shadowBlur = 0;
          ctx.fillStyle = `rgba(202, 138, 4, ${(0.34 + depthFactor * 0.42).toFixed(3)})`;
        }

        ctx.fillText(item.glyph, item.sx, item.sy);
      }

      ctx.shadowBlur = 0;
    };

    if (reducedMotion) {
      drawFrame(0.35);
      return;
    }

    const tick = (now: number) => {
      if (!visible) {
        rafId = 0;
        return;
      }
      if (!startTs) startTs = now;
      drawFrame((now - startTs) / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible && !rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-label="Símbolo Ômega girando em 360 graus formado por números amarelos"
      className="relative flex h-[88px] w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#FACC15]/45 bg-[#080A0F] shadow-[0_0_26px_rgba(250,204,21,0.2)]"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block h-[88px] w-[88px]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#FEF08A]/15"
      />
    </div>
  );
}
