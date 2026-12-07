/**
 * Cinematic 3D-projected editorial hardbound tome intro.
 * Deterministic time-based choreography (4.9s):
 *   Act 1 (0.00–1.10s): Midnight-navy embossed hardcover settles into studio light.
 *   Act 2 (1.00–2.85s): Front cover pivots smoothly open; 6 curved parchment leaves
 *                       fan across the spine with dynamic lighting & specular sheen.
 *   Act 3 (2.40–4.15s): Warm gutter luminescence, delicate golden dust motes,
 *                       and crisp Fraunces serif title reveal.
 *   Act 4 (4.15–4.90s): Gentle push-in dissolve into the portal.
 */
import { INTRO_CONFIG } from "../config";

export { INTRO_CONFIG };

export interface IntroOptions {
  bgCanvas: HTMLCanvasElement;
  fgCanvas: HTMLCanvasElement;
  onFinish: () => void;
  onStats?: (stats: { fps: number; particles: number }) => void;
}

export interface IntroHandle {
  destroy(): void;
}

type Vec3 = [number, number, number];
type Vec2 = { x: number; y: number };
type DustMote = {
  seedX: number;
  seedY: number;
  speed: number;
  size: number;
  phase: number;
  warm: boolean;
};

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function easeOutExpo(t: number): number {
  const u = clamp01(t);
  return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u);
}

function easeInOutCubic(t: number): number {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

function range(t: number, startMs: number, endMs: number): number {
  return clamp01((t - startMs) / (endMs - startMs));
}

export function startIntro(options: IntroOptions): IntroHandle {
  const bg = options.bgCanvas.getContext("2d");
  const fg = options.fgCanvas.getContext("2d");
  if (!bg || !fg) {
    options.onFinish();
    return { destroy() {} };
  }

  let width = 1;
  let height = 1;
  let scale = 1;
  let rafId = 0;
  let stopped = false;
  let startTime = -1;
  let aimX = 0;
  let aimY = 0;
  let ptrX = 0;
  let ptrY = 0;
  let frames = 0;
  let lastStats = 0;

  const motes: DustMote[] = Array.from({ length: 28 }, (_, i) => ({
    seedX: ((i * 73.13) % 200) - 100,
    seedY: ((i * 41.7) % 100) / 100,
    speed: 0.45 + ((i * 19.3) % 100) / 150,
    size: 1.0 + ((i * 29.1) % 100) / 55,
    phase: (i * 2.39996) % TAU,
    warm: i % 3 !== 0,
  }));

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, INTRO_CONFIG.dprMax);
    for (const c of [options.bgCanvas, options.fgCanvas]) {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
    }
    bg!.setTransform(dpr, 0, 0, dpr, 0, 0);
    fg!.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(width / 820, height / 620, 1.28);
  }

  // Camera projection: book lies in X-Y plane, spine along Y axis (x = 0), Z points up toward viewer.
  function project(
    p: Vec3,
    cx: number,
    cy: number,
    pitch: number,
    yaw: number,
    zoom: number,
  ): Vec2 {
    const [x0, y0, z0] = p;
    // Rotate around Y (yaw)
    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const x1 = x0 * cyaw + z0 * syaw;
    const z1 = -x0 * syaw + z0 * cyaw;
    // Rotate around X (pitch — tilts top of book away from viewer)
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const y2 = y0 * cp - z1 * sp;
    const z2 = y0 * sp + z1 * cp;

    const camDist = 780;
    const persp = (camDist / (camDist - z2)) * scale * zoom;
    return {
      x: cx + x1 * persp,
      y: cy + y2 * persp,
    };
  }

  function poly(ctx: CanvasRenderingContext2D, pts: Vec2[]) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  }

  function drawBackdrop(t: number, cx: number, cy: number, openAmt: number, glowAmt: number) {
    const ctx = bg!;
    const bgGrad = ctx.createRadialGradient(
      cx,
      cy - 20 * scale,
      10,
      cx,
      cy,
      Math.max(width, height) * 0.78,
    );
    bgGrad.addColorStop(0, "#121a30");
    bgGrad.addColorStop(0.45, "#090d19");
    bgGrad.addColorStop(1, "#03050a");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle diagonal volumetric key beam from top-left
    const beam = ctx.createRadialGradient(
      width * 0.32,
      height * 0.16,
      10,
      width * 0.44,
      height * 0.42,
      Math.max(width, height) * 0.65,
    );
    beam.addColorStop(0, `rgba(129, 160, 245, ${0.11 + openAmt * 0.05})`);
    beam.addColorStop(0.55, "rgba(79, 102, 185, 0.03)");
    beam.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, width, height);

    // Warm golden luminescence blooming from the open book gutter
    if (glowAmt > 0.005) {
      const aura = ctx.createRadialGradient(
        cx,
        cy - 18 * scale,
        8 * scale,
        cx,
        cy - 26 * scale,
        290 * scale,
      );
      aura.addColorStop(0, `rgba(251, 214, 138, ${0.24 * glowAmt})`);
      aura.addColorStop(0.35, `rgba(167, 139, 250, ${0.11 * glowAmt})`);
      aura.addColorStop(0.75, `rgba(56, 189, 248, ${0.04 * glowAmt})`);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);
    }

    // Gentle floating bokeh knowledge motes
    const moteAlpha = glowAmt * (1 - range(t, 4200, INTRO_CONFIG.durationMs));
    if (moteAlpha > 0.01) {
      for (const m of motes) {
        const life = (m.seedY + (t * 0.00018 * m.speed)) % 1;
        const fade = Math.sin(life * Math.PI);
        const mx = cx + (m.seedX * 2.1 + Math.sin(t * 0.0014 + m.phase) * 18) * scale;
        const my = cy + (35 - life * 235) * scale;
        const r = m.size * scale * (0.7 + 0.4 * fade);
        ctx.fillStyle = m.warm
          ? `rgba(252, 224, 158, ${fade * moteAlpha * 0.65})`
          : `rgba(186, 226, 255, ${fade * moteAlpha * 0.5})`;
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, TAU);
        ctx.fill();
      }
    }
  }

  /**
   * Draws a single 3D curved parchment sheet rotating around the spine (x=0)
   * from angle = 0 (resting right) to angle = Math.PI (resting left).
   */
  function drawCurvedPage(
    ctx: CanvasRenderingContext2D,
    angle: number,
    pageW: number,
    pageH: number,
    baseZ: number,
    bendStrength: number,
    inkVariant: number,
    proj: (p: Vec3) => Vec2,
  ) {
    const segs = 12;
    const halfH = pageH / 2;
    const topPts: Vec2[] = [];
    const botPts: Vec2[] = [];
    const normals: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const u = i / segs; // 0 at spine, 1 at fore-edge
      // Flexible curling curve: lags near fore-edge during mid-turn
      const lag = Math.sin(angle) * Math.sin(u * Math.PI * 0.85) * bendStrength;
      const localAngle = angle - lag * 0.34;
      const r = u * pageW;
      const arch = Math.sin(u * Math.PI) * (5.5 + Math.sin(angle) * 16 * bendStrength);
      const x = Math.cos(localAngle) * r;
      const z = baseZ + Math.sin(localAngle) * r + arch;

      // Slight vertical drape near outer edge while turning
      const yLift = -Math.sin(angle) * Math.sin(u * Math.PI) * 5;
      topPts.push(proj([x, -halfH + yLift, z]));
      botPts.push(proj([x, halfH + yLift, z]));
      // Approximate light response for shading across sheet strips
      normals.push(Math.cos(localAngle - 0.62));
    }

    // Draw strip-by-strip for realistic 3D parchment shading & specular curl sheen
    for (let i = 0; i < segs; i++) {
      const uMid = (i + 0.5) / segs;
      const nLit = normals[i];
      // Gutter occlusion near spine (u -> 0)
      const gutterShadow = 0.68 + 0.32 * Math.min(1, uMid * 3.6);
      // Warm ivory base with directional sheen
      const sheen = Math.pow(Math.max(0, 1 - Math.abs(nLit - 0.35) * 1.4), 3) * 24;
      const light = (0.78 + 0.22 * (nLit * 0.5 + 0.5)) * gutterShadow;
      const R = Math.min(255, Math.round(248 * light + sheen));
      const G = Math.min(252, Math.round(240 * light + sheen * 0.92));
      const B = Math.min(242, Math.round(222 * light + sheen * 0.72));

      poly(ctx, [topPts[i], topPts[i + 1], botPts[i + 1], botPts[i]]);
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fill();
    }

    // Subtle hairline editorial ink lines on the page face
    const visibility = Math.abs(Math.cos(angle));
    if (visibility > 0.25) {
      ctx.save();
      ctx.strokeStyle = `rgba(92, 82, 68, ${0.16 * visibility})`;
      ctx.lineWidth = Math.max(0.75, 0.95 * scale);
      const lineCount = 7;
      for (let ln = 0; ln < lineCount; ln++) {
        const ly = mix(-halfH * 0.68, halfH * 0.68, ln / (lineCount - 1));
        const uStart = 0.16;
        const uEnd = ln === lineCount - 1 ? 0.58 : ln === 0 && inkVariant % 2 === 0 ? 0.66 : 0.84;
        const pA = (() => {
          const lag = Math.sin(angle) * Math.sin(uStart * Math.PI * 0.85) * bendStrength;
          const la = angle - lag * 0.34;
          const arch = Math.sin(uStart * Math.PI) * (5.5 + Math.sin(angle) * 16 * bendStrength);
          return proj([Math.cos(la) * uStart * pageW, ly, baseZ + Math.sin(la) * uStart * pageW + arch]);
        })();
        const pM = (() => {
          const uMid = (uStart + uEnd) * 0.5;
          const lag = Math.sin(angle) * Math.sin(uMid * Math.PI * 0.85) * bendStrength;
          const la = angle - lag * 0.34;
          const arch = Math.sin(uMid * Math.PI) * (5.5 + Math.sin(angle) * 16 * bendStrength);
          return proj([Math.cos(la) * uMid * pageW, ly, baseZ + Math.sin(la) * uMid * pageW + arch]);
        })();
        const pB = (() => {
          const lag = Math.sin(angle) * Math.sin(uEnd * Math.PI * 0.85) * bendStrength;
          const la = angle - lag * 0.34;
          const arch = Math.sin(uEnd * Math.PI) * (5.5 + Math.sin(angle) * 16 * bendStrength);
          return proj([Math.cos(la) * uEnd * pageW, ly, baseZ + Math.sin(la) * uEnd * pageW + arch]);
        })();
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.quadraticCurveTo(pM.x, pM.y, pB.x, pB.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Crisp warm gilded edge contour
    ctx.beginPath();
    ctx.moveTo(topPts[0].x, topPts[0].y);
    for (let i = 1; i <= segs; i++) ctx.lineTo(topPts[i].x, topPts[i].y);
    ctx.lineTo(botPts[segs].x, botPts[segs].y);
    for (let i = segs - 1; i >= 0; i--) ctx.lineTo(botPts[i].x, botPts[i].y);
    ctx.strokeStyle = "rgba(180, 152, 108, 0.38)";
    ctx.lineWidth = Math.max(0.7, 0.85 * scale);
    ctx.stroke();
  }

  function drawFrontCover(
    ctx: CanvasRenderingContext2D,
    coverAngle: number,
    coverW: number,
    coverH: number,
    thickness: number,
    proj: (p: Vec3) => Vec2,
  ) {
    const halfH = coverH / 2;
    const ca = Math.cos(coverAngle);
    const sa = Math.sin(coverAngle);

    const tl = proj([0, -halfH, thickness]);
    const tr = proj([ca * coverW, -halfH, thickness + sa * coverW]);
    const br = proj([ca * coverW, halfH, thickness + sa * coverW]);
    const bl = proj([0, halfH, thickness]);

    // Determine whether outer cover or inner endpaper is facing viewer
    const showingOuter = coverAngle < Math.PI * 0.52;

    poly(ctx, [tl, tr, br, bl]);
    const grad = ctx.createLinearGradient(tl.x, tl.y, br.x, br.y);
    if (showingOuter) {
      grad.addColorStop(0, "#1c2848");
      grad.addColorStop(0.5, "#111a33");
      grad.addColorStop(1, "#0b1123");
    } else {
      grad.addColorStop(0, "#151e36");
      grad.addColorStop(1, "#0d1426");
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // Fine gold beveled border on cover
    ctx.strokeStyle = showingOuter ? "rgba(234, 198, 128, 0.65)" : "rgba(234, 198, 128, 0.25)";
    ctx.lineWidth = Math.max(1.1, 1.45 * scale);
    ctx.stroke();

    if (showingOuter) {
      const fade = clamp01(1 - coverAngle / (Math.PI * 0.48));
      // Inset gold filigree frame
      const m = 0.09;
      const fTL = proj([ca * coverW * m, -halfH * (1 - m * 1.4), thickness + sa * coverW * m]);
      const fTR = proj([ca * coverW * (1 - m), -halfH * (1 - m * 1.4), thickness + sa * coverW * (1 - m)]);
      const fBR = proj([ca * coverW * (1 - m), halfH * (1 - m * 1.4), thickness + sa * coverW * (1 - m)]);
      const fBL = proj([ca * coverW * m, halfH * (1 - m * 1.4), thickness + sa * coverW * m]);
      poly(ctx, [fTL, fTR, fBR, fBL]);
      ctx.strokeStyle = `rgba(241, 206, 136, ${0.42 * fade})`;
      ctx.lineWidth = Math.max(0.85, 1.0 * scale);
      ctx.stroke();

      // Embossed golden geometric compass / orbital emblem in center of closed cover
      const eCenter = proj([ca * coverW * 0.52, -halfH * 0.05, thickness + sa * coverW * 0.52]);
      const eRight = proj([ca * coverW * 0.66, -halfH * 0.05, thickness + sa * coverW * 0.66]);
      const eTop = proj([ca * coverW * 0.52, -halfH * 0.30, thickness + sa * coverW * 0.52]);
      const rx = Math.hypot(eRight.x - eCenter.x, eRight.y - eCenter.y);
      const ry = Math.hypot(eTop.x - eCenter.x, eTop.y - eCenter.y);

      ctx.save();
      ctx.strokeStyle = `rgba(246, 214, 146, ${0.78 * fade})`;
      ctx.lineWidth = Math.max(1, 1.35 * scale);
      ctx.beginPath();
      ctx.ellipse(eCenter.x, eCenter.y, Math.max(1, rx), Math.max(1, ry), 0, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = `rgba(186, 220, 255, ${0.45 * fade})`;
      ctx.lineWidth = Math.max(0.8, 1.0 * scale);
      ctx.beginPath();
      ctx.ellipse(eCenter.x, eCenter.y, Math.max(1, rx * 0.65), Math.max(1, ry * 0.65), 0, 0, TAU);
      ctx.stroke();

      // 4-point star inside emblem
      ctx.fillStyle = `rgba(248, 221, 158, ${0.88 * fade})`;
      ctx.beginPath();
      ctx.moveTo(eCenter.x, eCenter.y - ry * 0.48);
      ctx.lineTo(eCenter.x + rx * 0.14, eCenter.y - ry * 0.14);
      ctx.lineTo(eCenter.x + rx * 0.48, eCenter.y);
      ctx.lineTo(eCenter.x + rx * 0.14, eCenter.y + ry * 0.14);
      ctx.lineTo(eCenter.x, eCenter.y + ry * 0.48);
      ctx.lineTo(eCenter.x - rx * 0.14, eCenter.y + ry * 0.14);
      ctx.lineTo(eCenter.x - rx * 0.48, eCenter.y);
      ctx.lineTo(eCenter.x - rx * 0.14, eCenter.y - ry * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFrame(t: number) {
    const arrive = easeOutExpo(range(t, 0, 1150));
    const openAmt = easeInOutCubic(range(t, 920, 2250));
    const glowAmt = easeOutCubic(range(t, 1550, 2950));
    const titleAmt = easeOutCubic(range(t, 2450, 3450));
    const exitAmt = easeInOutCubic(range(t, 4150, INTRO_CONFIG.durationMs));

    const cx = width * 0.5 + ptrX * 0.5;
    const cy = height * 0.44 + ptrY * 0.35 + (1 - arrive) * 44 * scale;

    drawBackdrop(t, cx, cy, openAmt, glowAmt);

    const ctx = fg!;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.globalAlpha = clamp01(arrive * 1.45) * (1 - exitAmt * 0.92);

    const bookW = 166;
    const bookH = 212;
    const pageW = 156;
    const pageH = 198;
    const blockThickness = 18;

    // Smooth camera angle: slightly oblique while closed, opens into balanced editorial view
    const pitch = mix(0.56, 0.44, openAmt) + ptrY * 0.0018;
    const yaw = mix(-0.24, 0.0, openAmt) + ptrX * 0.0022;
    const zoom = mix(0.92, 1.0, arrive) + exitAmt * 0.07;

    // Shift spine horizontally so closed book sits centered, then open spread centers naturally
    const spineOffsetX = mix(-bookW * 0.48, 0, openAmt);
    const proj = (p: Vec3) =>
      project([p[0] + spineOffsetX, p[1], p[2]], cx, cy, pitch, yaw, zoom);

    // 1. Soft studio drop shadow beneath the tome
    const shLeft = proj([-bookW * openAmt * 1.04 - 8, 12, -16]);
    const shRight = proj([bookW * 1.06 + 8, 12, -16]);
    const shMidX = (shLeft.x + shRight.x) * 0.5;
    const shMidY = cy + 78 * scale;
    const shRx = Math.max(40, Math.abs(shRight.x - shLeft.x) * 0.56);
    const shRy = 34 * scale;
    const shadowGrad = ctx.createRadialGradient(shMidX, shMidY, 4, shMidX, shMidY, shRx);
    shadowGrad.addColorStop(0, "rgba(0, 0, 0, 0.62)");
    shadowGrad.addColorStop(0.65, "rgba(0, 0, 0, 0.24)");
    shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(shMidX, shMidY, shRx, shRy, 0, 0, TAU);
    ctx.fill();

    // 2. Back hardcover (always rests right at z = 0)
    const halfH = bookH / 2;
    const backTL = proj([0, -halfH, 0]);
    const backTR = proj([bookW, -halfH, 0]);
    const backBR = proj([bookW, halfH, 0]);
    const backBL = proj([0, halfH, 0]);
    poly(ctx, [backTL, backTR, backBR, backBL]);
    const backGrad = ctx.createLinearGradient(backTL.x, backTL.y, backBR.x, backBR.y);
    backGrad.addColorStop(0, "#121a31");
    backGrad.addColorStop(1, "#0a0f1f");
    ctx.fillStyle = backGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(234, 198, 128, 0.42)";
    ctx.lineWidth = Math.max(1, 1.3 * scale);
    ctx.stroke();

    // 3. Left opened board (appears once front cover passes 90 deg)
    const coverAngle = openAmt * (Math.PI * 0.94);
    if (coverAngle >= Math.PI * 0.52) {
      drawFrontCover(ctx, coverAngle, bookW, bookH, 0, proj);
    }

    // 4. Right gilded page-block fore-edge & bottom thickness
    const pHalfH = pageH / 2;
    const rightTopZ = mix(blockThickness, blockThickness * 0.52, openAmt);
    const rEdgeBL = proj([pageW, pHalfH, 0]);
    const rEdgeBR = proj([pageW, pHalfH, rightTopZ]);
    const rEdgeTR = proj([pageW, -pHalfH, rightTopZ]);
    const rEdgeTL = proj([pageW, -pHalfH, 0]);
    poly(ctx, [rEdgeTL, rEdgeTR, rEdgeBR, rEdgeBL]);
    const gildGrad = ctx.createLinearGradient(rEdgeTL.x, rEdgeTL.y, rEdgeTR.x, rEdgeTR.y);
    gildGrad.addColorStop(0, "#b89b6a");
    gildGrad.addColorStop(0.5, "#e6d2a6");
    gildGrad.addColorStop(1, "#c9ae7a");
    ctx.fillStyle = gildGrad;
    ctx.fill();

    // Bottom edge of right page block
    const rbL0 = proj([0, pHalfH, 0]);
    const rbL1 = proj([0, pHalfH, rightTopZ]);
    poly(ctx, [rbL0, rbL1, rEdgeBR, rEdgeBL]);
    ctx.fillStyle = "#cbb58e";
    ctx.fill();

    // 5. Left accumulated page-block thickness (grows as pages flip left)
    const leftTopZ = blockThickness * 0.48 * openAmt;
    if (openAmt > 0.25) {
      const lbR0 = proj([0, pHalfH, 0]);
      const lbR1 = proj([0, pHalfH, leftTopZ]);
      const lbL1 = proj([-pageW * Math.cos(Math.PI - coverAngle) * 0.99, pHalfH, leftTopZ]);
      const lbL0 = proj([-pageW * Math.cos(Math.PI - coverAngle) * 0.99, pHalfH, 0]);
      poly(ctx, [lbR0, lbR1, lbL1, lbL0]);
      ctx.fillStyle = "#bfa77f";
      ctx.fill();
    }

    // 6. Static resting right parchment sheet & left parchment sheet
    if (openAmt > 0.04) {
      drawCurvedPage(ctx, 0.03, pageW, pageH, rightTopZ, 0.45, 0, proj);
    }
    if (openAmt > 0.42) {
      const leftSheetAngle = Math.min(Math.PI - 0.05, coverAngle - 0.04);
      drawCurvedPage(ctx, leftSheetAngle, pageW, pageH, leftTopZ, 0.45, 1, proj);
    }

    // 7. Six staggered fanning parchment sheets turning across the spine!
    const leafCount = 6;
    const leafStates = Array.from({ length: leafCount }, (_, idx) => {
      const startMs = 1220 + idx * 210;
      const endMs = startMs + 980;
      const prog = easeInOutCubic(range(t, startMs, endMs));
      const ang = mix(0.05, Math.PI - 0.07 - idx * 0.006, prog);
      return { idx, prog, ang };
    }).filter((l) => l.prog > 0.005 && l.prog < 0.995);

    // Painter's order: draw leaves closer to flat first, highest arching leaf last
    leafStates.sort((a, b) => Math.sin(a.ang) - Math.sin(b.ang));
    for (const leaf of leafStates) {
      const baseZ = mix(rightTopZ, leftTopZ, leaf.prog);
      drawCurvedPage(
        ctx,
        leaf.ang,
        pageW,
        pageH,
        baseZ + 1.5,
        0.95 + (leaf.idx % 2) * 0.14,
        leaf.idx,
        proj,
      );
    }

    // 8. Front hardcover while still lifting (< 90 deg, renders in front of pages)
    if (coverAngle < Math.PI * 0.52) {
      drawFrontCover(ctx, coverAngle, bookW, bookH, blockThickness + 1, proj);
    }

    // 9. Rounded leather spine with 4 subtle golden ribs
    const spTop = proj([0, -halfH, 4]);
    const spBot = proj([0, halfH, 4]);
    ctx.strokeStyle = "#182442";
    ctx.lineWidth = Math.max(4, 7.5 * scale);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(spTop.x, spTop.y);
    ctx.lineTo(spBot.x, spBot.y);
    ctx.stroke();

    // Subtle warm crease highlight inside the open spine
    if (openAmt > 0.35) {
      const gutterGrad = ctx.createLinearGradient(spTop.x, spTop.y, spBot.x, spBot.y);
      gutterGrad.addColorStop(0, "rgba(251, 217, 146, 0)");
      gutterGrad.addColorStop(0.5, `rgba(251, 217, 146, ${0.42 * openAmt})`);
      gutterGrad.addColorStop(1, "rgba(251, 217, 146, 0)");
      ctx.strokeStyle = gutterGrad;
      ctx.lineWidth = Math.max(1.5, 2.4 * scale);
      ctx.beginPath();
      ctx.moveTo(spTop.x, spTop.y);
      ctx.lineTo(spBot.x, spBot.y);
      ctx.stroke();
    }

    // 10. Editorial Crest Typography ("Tudo em um só lugar")
    if (titleAmt > 0.01) {
      const titleY = cy + 162 * scale + (1 - titleAmt) * 16 * scale;
      ctx.save();
      ctx.globalAlpha *= titleAmt;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Main serif title
      const fontSize = Math.round(Math.max(22, Math.min(38, 33 * scale)));
      ctx.font = `600 ${fontSize}px Fraunces, Georgia, serif`;
      ctx.fillStyle = "#f8f4ec";
      ctx.shadowColor = "rgba(251, 214, 138, 0.28)";
      ctx.shadowBlur = 18 * scale;
      ctx.fillText("Tudo em um só lugar", width * 0.5, titleY);

      // Expanding thin golden divider rule
      ctx.shadowBlur = 0;
      const ruleHalfW = 88 * scale * easeOutCubic(range(t, 2650, 3550));
      if (ruleHalfW > 2) {
        const ruleGrad = ctx.createLinearGradient(
          width * 0.5 - ruleHalfW,
          0,
          width * 0.5 + ruleHalfW,
          0,
        );
        ruleGrad.addColorStop(0, "rgba(246, 214, 146, 0)");
        ruleGrad.addColorStop(0.5, "rgba(246, 214, 146, 0.78)");
        ruleGrad.addColorStop(1, "rgba(246, 214, 146, 0)");
        ctx.strokeStyle = ruleGrad;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(width * 0.5 - ruleHalfW, titleY + 23 * scale);
        ctx.lineTo(width * 0.5 + ruleHalfW, titleY + 23 * scale);
        ctx.stroke();
      }

      // Editorial kicker subtitle
      const subAmt = easeOutCubic(range(t, 2800, 3650));
      ctx.globalAlpha = clamp01(arrive * 1.45) * (1 - exitAmt * 0.92) * subAmt * 0.85;
      const subSize = Math.round(Math.max(10, Math.min(12.5, 11.5 * scale)));
      ctx.font = `600 ${subSize}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = "#d9cba8";
      ctx.fillText(
        "E N C I C L O P É D I A   V I S U A L   D O   E N S I N O   M É D I O",
        width * 0.5,
        titleY + 41 * scale,
      );
      ctx.restore();
    }

    ctx.restore();
  }

  function tick(now: number) {
    if (stopped) return;
    if (startTime < 0) startTime = now;
    const elapsed = now - startTime;

    ptrX += (aimX - ptrX) * 0.08;
    ptrY += (aimY - ptrY) * 0.08;

    drawFrame(elapsed);

    frames++;
    if (options.onStats && now - lastStats > 400) {
      const fps = Math.round((frames * 1000) / Math.max(1, now - lastStats));
      options.onStats({ fps, particles: motes.length });
      frames = 0;
      lastStats = now;
    }

    if (elapsed >= INTRO_CONFIG.durationMs) {
      stopped = true;
      options.onFinish();
      return;
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function onPointer(ev: PointerEvent) {
    aimX = ((ev.clientX / Math.max(1, width)) - 0.5) * 24;
    aimY = ((ev.clientY / Math.max(1, height)) - 0.5) * 18;
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  rafId = window.requestAnimationFrame(tick);

  return {
    destroy() {
      stopped = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
    },
  };
}
