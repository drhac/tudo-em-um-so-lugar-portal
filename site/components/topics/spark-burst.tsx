"use client";

const SPARK_COLORS = ["#8B5CF6", "#0EA5E9", "#10B981", "#F59E0B", "#C7D2FE"];

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
};

/**
 * Dispara uma explosão curta e leve de partículas luminosas em um <canvas>
 * temporário sobre o clique de conclusão. Ignora automaticamente se o usuário
 * preferir movimento reduzido.
 */
export function triggerSparkBurst(originX?: number, originY?: number): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: `${w}px`,
    height: `${h}px`,
    pointerEvents: "none",
    zIndex: "90",
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }
  ctx.scale(dpr, dpr);

  const cx = originX && originX > 0 ? originX : w / 2;
  const cy = originY && originY > 0 ? originY : h / 2;

  const particles: Particle[] = Array.from({ length: 34 }, (_, idx) => {
    const angle = (Math.PI * 2 * idx) / 34 + (Math.random() - 0.5) * 0.35;
    const speed = 2.8 + Math.random() * 5.6;
    return {
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.6,
      size: 2.2 + Math.random() * 2.8,
      color: SPARK_COLORS[idx % SPARK_COLORS.length],
      alpha: 1,
      decay: 0.02 + Math.random() * 0.015,
    };
  });

  let frameId = 0;
  const step = () => {
    ctx.clearRect(0, 0, w, h);
    let alive = 0;
    for (const p of particles) {
      if (p.alpha <= 0) continue;
      alive++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.975;
      p.alpha -= p.decay;
      if (p.alpha <= 0) continue;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (alive > 0) {
      frameId = window.requestAnimationFrame(step);
    } else {
      window.cancelAnimationFrame(frameId);
      canvas.remove();
    }
  };

  frameId = window.requestAnimationFrame(step);
}
