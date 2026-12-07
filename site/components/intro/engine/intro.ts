/** Deterministic silk-like ribbons: edge arrival -> orbit -> open book.
 * Every point follows an analytic curve. No random forces, additive accumulation,
 * flashes, or frame-dependent simulation. Canvas is cleared on every frame.
 */
import { INTRO_CONFIG } from "../config";

export { INTRO_CONFIG };
export interface IntroOptions {
  bgCanvas: HTMLCanvasElement;
  fgCanvas: HTMLCanvasElement;
  onFinish: () => void;
  onStats?: (stats: { fps: number; particles: number }) => void;
}
export interface IntroHandle { destroy(): void }
type Point = { x: number; y: number };
type Ribbon = { side: number; lane: number; group: number; depth: number };
const TAU = Math.PI * 2;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (a: number, b: number, t: number) => {
  const p = clamp((t - a) / (b - a));
  return p * p * p * (p * (p * 6 - 15) + 10);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function startIntro(options: IntroOptions): IntroHandle {
  const bg = options.bgCanvas.getContext("2d");
  const ink = options.fgCanvas.getContext("2d");
  if (!bg || !ink) { options.onFinish(); return { destroy() {} }; }
  const background = bg;
  const ctx = ink;
  let width = 1, height = 1, scale = 1;
  let raf = 0, stopped = false, start = -1;
  let pointerX = 0, pointerY = 0, aimX = 0, aimY = 0;
  let ribbons: Ribbon[] = [];
  let backdrop: CanvasGradient;
  let lastStats = 0, frames = 0;
  const samples = 96;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, INTRO_CONFIG.dprMax);
    for (const canvas of [options.bgCanvas, options.fgCanvas]) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    background.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(width / 760, height / 610, 1.4);
    backdrop = background.createRadialGradient(width * .5, height * .46, 0,
      width * .5, height * .46, Math.max(width, height) * .7);
    backdrop.addColorStop(0, "#11151b");
    backdrop.addColorStop(.5, "#080b10");
    backdrop.addColorStop(1, "#030508");
    const count = width < 640 ? 30 : 46;
    ribbons = Array.from({ length: count * 2 }, (_, i) => ({
      side: i < count ? -1 : 1,
      lane: (i % count) / (count - 1),
      group: Math.floor((i % count) / (count / 4)),
      depth: .5 + .5 * Math.cos(i * 2.39996),
    }));
  }

  /** Curved page contours share the spine and fan outward like thin sheets. */
  function page(u: number, lane: number, side: number, t: number): Point {
    const lift = Math.sin(Math.PI * u) * Math.sin(lane * Math.PI);
    const settle = 1 - smooth(5900, 6900, t);
    return {
      x: side * (239 * u + lane * 9 * u),
      y: (lane - .5) * 169 - 57 * Math.sin(u * Math.PI * .73) - 10 * u
        + lift * settle * 6,
    };
  }

  /** Four nested bundles per side, each a continuous, orderly orbital ribbon. */
  function orbit(u: number, ribbon: Ribbon, t: number): Point {
    const { lane, side, group } = ribbon;
    const theta = u * Math.PI * 1.48 + side * .19 + group * .39
      + t * .00014;
    const r = .68 + lane * .36;
    const x = Math.cos(theta) * width * .53 * r;
    const y = Math.sin(theta) * height * .58 * r;
    // A slight shared tilt gives depth without free-flight turbulence.
    return { x: x * side, y: y * .82 + x * side * .19 };
  }

  function ribbonPoint(u: number, ribbon: Ribbon, t: number): Point {
    const flow = orbit(u, ribbon, t);
    const target = page(u, ribbon.lane, ribbon.side, t);
    const arrive = smooth(0, 1900, t);
    const align = smooth(2700 + ribbon.group * 110 + ribbon.lane * 200,
      6000 + ribbon.group * 85, t);
    const outside = 1 + (1 - arrive) * .68;
    return {
      x: mix(flow.x * outside, target.x * scale, align),
      y: mix(flow.y * outside, target.y * scale, align),
    };
  }

  function stroke(points: Point[], alpha: number, weight: number, color = "201,211,225") {
    if (points.length < 2 || alpha <= 0) return;
    ctx.strokeStyle = `rgba(${color},${alpha})`;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  }

  function draw(t: number) {
    background.fillStyle = backdrop;
    background.fillRect(0, 0, width, height);
    ctx.clearRect(0, 0, width, height);
    // No accumulated glow: luminosity stays bounded, including at the spine.
    ctx.globalCompositeOperation = "source-over";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.save();
    ctx.translate(width / 2 + pointerX, height / 2 + pointerY);
    const opening = smooth(150, 1550, t);
    const settle = smooth(5400, 6800, t);
    const exit = 1 - smooth(7550, INTRO_CONFIG.durationMs, t) * .18;
    ctx.globalAlpha = exit;

    for (const ribbon of ribbons) {
      const points: Point[] = [];
      // Leading edge writes the ribbons in; the entire strand then becomes a page.
      const reveal = smooth(ribbon.group * 100, 1750 + ribbon.group * 130, t);
      const shown = Math.floor(samples * reveal);
      for (let j = 0; j <= shown; j++) points.push(ribbonPoint(j / samples, ribbon, t));
      const alpha = opening * mix(.13 + ribbon.depth * .18, .20, settle);
      stroke(points, alpha, mix(.6 + ribbon.depth * .28, .65, settle));

      // Tiny pearls travel on the exact same rails as the continuous lines.
      const dustAlpha = opening * (1 - smooth(5200, 6500, t));
      if (dustAlpha > .002) {
        for (let k = 0; k < 17; k++) {
          const u = ((k / 17 + t * .000065 + ribbon.lane * .13) % 1);
          if (u > reveal) continue;
          const p = ribbonPoint(u, ribbon, t);
          ctx.fillStyle = `rgba(218,227,239,${dustAlpha * (.23 + ribbon.depth * .3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, .55 + ribbon.depth * .3, 0, TAU);
          ctx.fill();
        }
        // A short moving highlight, with no bloom or point-light explosion.
        const head = ((t * .00018 + ribbon.lane * .67) % 1);
        if (head < reveal) {
          const glint = Array.from({length: 6}, (_, j) =>
            ribbonPoint(Math.max(0, head - j * .003), ribbon, t));
          stroke(glint, dustAlpha * .45, .9, "224,232,244");
        }
      }
    }

    // Book silhouette: covers, fore-edges and a double seam, not a flat icon.
    const details = smooth(4600, 6300, t);
    if (details > 0) {
      ctx.save();
      ctx.scale(scale, scale);
      for (const side of [-1, 1]) {
        for (const lane of [0, 1]) {
          const edge = Array.from({length: 97}, (_, i) => page(i / 96, lane, side, t));
          stroke(edge, details * .70, 1.15 / Math.sqrt(scale));
        }
        const foreEdge = Array.from({length: 41}, (_, i) => page(1, i / 40, side, t));
        stroke(foreEdge, details * .56, .85 / Math.sqrt(scale));
        for (let sheet = 1; sheet <= 3; sheet++) {
          const cover = Array.from({length: 97}, (_, i) => {
            const p = page(i / 96, 1, side, t);
            return { x: p.x + side * sheet * 1.5, y: p.y + sheet * 3 };
          });
          stroke(cover, details * (.42 - sheet * .07), .8 / Math.sqrt(scale));
        }
        stroke([{x: side * 2.5, y: -84}, {x: side * 2.5, y: 85}], details * .5, .65);
      }
      // One turning leaf settles into the book, driven by a shared hinge.
      const turn = smooth(5400, 7000, t);
      if (turn > 0 && turn < 1) {
        const angle = Math.PI * turn;
        for (const lane of [0, 1]) {
          const leaf = Array.from({length: 65}, (_, i) => {
            const u = i / 64;
            const p = page(u, lane, 1, t);
            return { x: p.x * Math.cos(angle),
              y: p.y - Math.sin(angle) * Math.sin(u * Math.PI * .5) * 104 };
          });
          stroke(leaf, details * Math.sin(Math.PI * turn) * .5, .8);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function onPointer(event: PointerEvent) {
    aimX = (event.clientX / width - .5) * 8;
    aimY = (event.clientY / height - .5) * 6;
  }
  function destroy() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointer);
  }
  function frame(now: number) {
    if (stopped) return;
    if (start < 0) { start = now; lastStats = now; }
    const t = now - start;
    pointerX += (aimX - pointerX) * .035;
    pointerY += (aimY - pointerY) * .035;
    try { draw(t); } catch (error) {
      console.warn("[intro] falha ao desenhar; abrindo painel.", error);
      destroy(); options.onFinish(); return;
    }
    frames++;
    if (now - lastStats >= 1000) {
      options.onStats?.({ fps: Math.round(frames * 1000 / (now - lastStats)),
        particles: ribbons.length * 17 });
      frames = 0; lastStats = now;
    }
    if (t >= INTRO_CONFIG.durationMs) { destroy(); options.onFinish(); return; }
    raf = requestAnimationFrame(frame);
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  raf = requestAnimationFrame(frame);
  return { destroy };
}
