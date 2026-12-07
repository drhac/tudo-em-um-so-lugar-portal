"use client";

import { useEffect, useState, type RefObject } from "react";

export type Point2D = { x: number; y: number };
export type CurveSample = { x: number; y: number; angle: number };

/**
 * 60fps smooth animation clock driven by requestAnimationFrame with:
 * - Clamped delta time (dt <= 0.05s) so tab switches never cause jumps
 * - Automatic IntersectionObserver pause when scrolled offscreen
 * - Strict prefers-reduced-motion compliance
 */
export function useSmoothPhase(
  playing: boolean,
  cycleSeconds = 4.0,
  containerRef?: RefObject<HTMLElement | null>,
): { phase: number; time: number } {
  const [time, setTime] = useState(0);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "120px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [containerRef]);

  useEffect(() => {
    if (!playing || !inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let rafId = 0;
    let lastNow = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0), 0.05);
      lastNow = now;
      setTime((prev) => prev + dt);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, inView]);

  const safeCycle = Math.max(0.2, cycleSeconds);
  const phase = ((time % safeCycle) + safeCycle) % safeCycle / safeCycle;
  return { phase, time };
}

/** Smooth cubic Bézier evaluation returning exact point and tangent angle (degrees). */
export function cubicBezierPoint(
  t: number,
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
): CurveSample {
  const u = Math.max(0, Math.min(1, t));
  const inv = 1 - u;
  const b0 = inv * inv * inv;
  const b1 = 3 * inv * inv * u;
  const b2 = 3 * inv * u * u;
  const b3 = u * u * u;
  const x = b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x;
  const y = b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y;

  const dx =
    3 * inv * inv * (p1.x - p0.x) +
    6 * inv * u * (p2.x - p1.x) +
    3 * u * u * (p3.x - p2.x);
  const dy =
    3 * inv * inv * (p1.y - p0.y) +
    6 * inv * u * (p2.y - p1.y) +
    3 * u * u * (p3.y - p2.y);

  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** Smooth quadratic Bézier evaluation returning exact point and tangent angle (degrees). */
export function quadBezierPoint(
  t: number,
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
): CurveSample {
  const u = Math.max(0, Math.min(1, t));
  const inv = 1 - u;
  const x = inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x;
  const y = inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y;
  const dx = 2 * inv * (p1.x - p0.x) + 2 * u * (p2.x - p1.x);
  const dy = 2 * inv * (p1.y - p0.y) + 2 * u * (p2.y - p1.y);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** Word-boundary line wrapper so SVG <text> labels never slice words mid-character. */
export function wrapTextLines(
  text: string,
  maxChars: number,
  maxLines = 3,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        // Put remaining text on final line, trimming cleanly if needed
        continue;
      }
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    const last = kept[maxLines - 1] ?? "";
    kept[maxLines - 1] =
      last.length > maxChars - 1 ? `${last.slice(0, maxChars - 1).trimEnd()}…` : `${last}…`;
    return kept;
  }
  return lines;
}

export const easeInOutSine = (t: number): number =>
  -(Math.cos(Math.PI * Math.max(0, Math.min(1, t))) - 1) / 2;

export const easeOutCubic = (t: number): number => {
  const u = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - u, 3);
};

/** Realistic double-beat cardiac lub-dub pulse (0..1) for anatomical hearts. */
export function cardiacPulse(phase: number): { atrial: number; ventricular: number } {
  const p = ((phase % 1) + 1) % 1;
  // Atrial systole peaks around p = 0.14
  const aDist = Math.abs(p - 0.14);
  const atrial = aDist < 0.12 ? Math.cos((aDist / 0.12) * (Math.PI / 2)) ** 2 : 0;
  // Ventricular systole peaks sharply around p = 0.30
  const vDist = Math.abs(p - 0.3);
  const ventricular = vDist < 0.16 ? Math.cos((vDist / 0.16) * (Math.PI / 2)) ** 2 : 0;
  return { atrial, ventricular };
}
