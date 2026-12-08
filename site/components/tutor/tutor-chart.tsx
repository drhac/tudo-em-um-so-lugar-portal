"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { BarChart3 } from "lucide-react";

export type TutorChartSeries = {
  name?: string;
  color?: string;
  expr?: string;
  values?: number[];
  points?: Array<{ x: number; y: number }>;
};

export type TutorChartHighlight = {
  x: number;
  y: number;
  label?: string;
};

export type TutorChartSpec = {
  type: "function" | "line" | "area" | "bar" | "pie" | "donut";
  title?: string;
  subtitle?: string;
  xLabel?: string;
  yLabel?: string;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  labels?: string[];
  values?: number[];
  expr?: string;
  series?: TutorChartSeries[];
  highlights?: TutorChartHighlight[];
};

const PORTAL_PALETTE = [
  "#38bdf8", // Exatas Sky
  "#facc15", // Ômega Gold
  "#34d399", // Naturezas Emerald
  "#a78bfa", // Humanas Violet
  "#f87171", // Coral Highlight
  "#fb923c", // Warm Amber
];

function resolveSeriesColor(color: string | undefined, idx: number): string {
  if (!color) return PORTAL_PALETTE[idx % PORTAL_PALETTE.length];
  const c = color.trim().toLowerCase();
  if (/^#[0-9a-f]{3,8}$/i.test(c)) return c;
  const named: Record<string, string> = {
    blue: "#38bdf8",
    sky: "#38bdf8",
    cyan: "#38bdf8",
    exatas: "#38bdf8",
    yellow: "#facc15",
    gold: "#facc15",
    amber: "#fbbf24",
    outros: "#facc15",
    green: "#34d399",
    emerald: "#34d399",
    naturezas: "#34d399",
    purple: "#a78bfa",
    violet: "#a78bfa",
    humanas: "#a78bfa",
    red: "#f87171",
    rose: "#f87171",
    orange: "#fb923c",
  };
  return named[c] || PORTAL_PALETTE[idx % PORTAL_PALETTE.length];
}

function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs === 0) return "0";
  if (abs >= 10000 || (abs > 0 && abs < 0.001)) {
    return n.toExponential(1).replace(".", ",");
  }
  const digits = abs >= 100 ? 0 : abs >= 10 ? 1 : 2;
  return Number(n.toFixed(digits)).toLocaleString("pt-BR", {
    maximumFractionDigits: digits,
  });
}

/* ============================================================================
   SAFE RECURSIVE-DESCENT MATH EXPRESSION EVALUATOR (NO eval / NO Function)
   Supports: + - * / ^, (), x, t, pi, e, sin, cos, tan, sqrt, abs, ln, log, exp
   ============================================================================ */

type MathToken =
  | { type: "num"; value: number }
  | { type: "id"; value: string }
  | { type: "op"; value: string }
  | { type: "lparen" }
  | { type: "rparen" };

function tokenizeMath(raw: string): MathToken[] | null {
  let s = raw
    .trim()
    .replace(/^[a-zA-Z]\s*\(\s*[a-zA-Z]\s*\)\s*=\s*/, "") // strip "f(x) =" or "v(t) ="
    .replace(/^y\s*=\s*/i, "")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/−/g, "-")
    .replace(/×/g, "*")
    .replace(/·/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi")
    .replace(/,/g, ".");

  if (!s || s.length > 140) return null;

  const rawTokens: MathToken[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let start = i;
      while (i < s.length && /[0-9.]/.test(s[i])) i++;
      const val = Number(s.slice(start, i));
      if (!Number.isFinite(val)) return null;
      rawTokens.push({ type: "num", value: val });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let start = i;
      while (i < s.length && /[a-zA-Z]/.test(s[i])) i++;
      rawTokens.push({ type: "id", value: s.slice(start, i).toLowerCase() });
      continue;
    }
    if ("+-*/^".includes(ch)) {
      rawTokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    if (ch === "(") {
      rawTokens.push({ type: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      rawTokens.push({ type: "rparen" });
      i++;
      continue;
    }
    return null;
  }

  // Insert implicit multiplication: 2x -> 2*x, 2(x+1) -> 2*(x+1), (x)(x+1) -> (x)*(x+1), x sin(x) -> x*sin(x)
  const out: MathToken[] = [];
  for (let k = 0; k < rawTokens.length; k++) {
    const cur = rawTokens[k];
    if (k > 0) {
      const prev = rawTokens[k - 1];
      const prevEndsAtom =
        prev.type === "num" ||
        prev.type === "rparen" ||
        (prev.type === "id" && (prev.value === "x" || prev.value === "t" || prev.value === "pi" || prev.value === "e"));
      const curStartsAtom =
        cur.type === "num" || cur.type === "lparen" || cur.type === "id";
      if (prevEndsAtom && curStartsAtom) {
        out.push({ type: "op", value: "*" });
      }
    }
    out.push(cur);
  }
  return out;
}

function compileSafeMathExpr(expr: string): ((x: number) => number) | null {
  const tokens = tokenizeMath(expr);
  if (!tokens || tokens.length === 0) return null;

  const evalWithX = (xVal: number): number => {
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseAddSub = (): number => {
      let left = parseMulDiv();
      while (peek()?.type === "op" && (peek() as { value: string }).value.match(/^[+-]$/)) {
        const op = (consume() as { value: string }).value;
        const right = parseMulDiv();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    };

    const parseMulDiv = (): number => {
      let left = parseUnary();
      while (peek()?.type === "op" && (peek() as { value: string }).value.match(/^[*/]$/)) {
        const op = (consume() as { value: string }).value;
        const right = parseUnary();
        left = op === "*" ? left * right : right === 0 ? NaN : left / right;
      }
      return left;
    };

    const parseUnary = (): number => {
      if (peek()?.type === "op" && ((peek() as { value: string }).value === "-" || (peek() as { value: string }).value === "+")) {
        const op = (consume() as { value: string }).value;
        const val = parseUnary();
        return op === "-" ? -val : val;
      }
      return parsePow();
    };

    const parsePow = (): number => {
      const base = parsePrimary();
      if (peek()?.type === "op" && (peek() as { value: string }).value === "^") {
        consume();
        const exp = parseUnary();
        return Math.pow(base, exp);
      }
      return base;
    };

    const parsePrimary = (): number => {
      const tok = peek();
      if (!tok) return NaN;
      if (tok.type === "num") {
        consume();
        return tok.value;
      }
      if (tok.type === "lparen") {
        consume();
        const val = parseAddSub();
        if (peek()?.type === "rparen") consume();
        return val;
      }
      if (tok.type === "id") {
        consume();
        const id = tok.value;
        if (id === "x" || id === "t") return xVal;
        if (id === "pi") return Math.PI;
        if (id === "e") return Math.E;

        // Function call
        let arg: number;
        if (peek()?.type === "lparen") {
          consume();
          arg = parseAddSub();
          if (peek()?.type === "rparen") consume();
        } else {
          arg = parseUnary();
        }
        switch (id) {
          case "sin":
          case "sen":
            return Math.sin(arg);
          case "cos":
            return Math.cos(arg);
          case "tan":
          case "tg":
            return Math.tan(arg);
          case "sqrt":
          case "raiz":
            return arg < 0 ? NaN : Math.sqrt(arg);
          case "abs":
            return Math.abs(arg);
          case "ln":
            return arg <= 0 ? NaN : Math.log(arg);
          case "log":
          case "log10":
            return arg <= 0 ? NaN : Math.log10(arg);
          case "log2":
            return arg <= 0 ? NaN : Math.log2(arg);
          case "exp":
            return Math.exp(arg);
          default:
            return NaN;
        }
      }
      return NaN;
    };

    const res = parseAddSub();
    if (pos < tokens.length) return NaN;
    return res;
  };

  // Probe expression to make sure it parses cleanly on at least one point
  const probes = [0, 1, 2, -1, 0.5, 5];
  const anyFinite = probes.some((p) => Number.isFinite(evalWithX(p)));
  return anyFinite ? evalWithX : null;
}

export function parseTutorChartSpec(rawJson: string): TutorChartSpec | null {
  try {
    const cleaned = rawJson.trim();
    if (!cleaned.startsWith("{")) return null;
    const obj = JSON.parse(cleaned) as Record<string, unknown>;
    if (!obj || typeof obj !== "object") return null;

    const rawType = String(obj.type || "").toLowerCase();
    const validTypes = new Set(["function", "line", "area", "bar", "pie", "donut"]);
    if (!validTypes.has(rawType)) return null;

    const spec: TutorChartSpec = {
      type: rawType as TutorChartSpec["type"],
      title: typeof obj.title === "string" ? obj.title.slice(0, 110) : undefined,
      subtitle: typeof obj.subtitle === "string" ? obj.subtitle.slice(0, 160) : undefined,
      xLabel: typeof obj.xLabel === "string" ? obj.xLabel.slice(0, 40) : undefined,
      yLabel: typeof obj.yLabel === "string" ? obj.yLabel.slice(0, 40) : undefined,
      xMin: typeof obj.xMin === "number" && Number.isFinite(obj.xMin) ? obj.xMin : undefined,
      xMax: typeof obj.xMax === "number" && Number.isFinite(obj.xMax) ? obj.xMax : undefined,
      yMin: typeof obj.yMin === "number" && Number.isFinite(obj.yMin) ? obj.yMin : undefined,
      yMax: typeof obj.yMax === "number" && Number.isFinite(obj.yMax) ? obj.yMax : undefined,
      expr: typeof obj.expr === "string" ? obj.expr.slice(0, 140) : undefined,
      labels: Array.isArray(obj.labels)
        ? obj.labels.slice(0, 18).map((l) => String(l).slice(0, 32))
        : undefined,
      values: Array.isArray(obj.values)
        ? obj.values.slice(0, 18).map((v) => Number(v))
        : undefined,
      series: Array.isArray(obj.series)
        ? obj.series.slice(0, 5).map((s) => {
            const item = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
            return {
              name: typeof item.name === "string" ? item.name.slice(0, 44) : undefined,
              color: typeof item.color === "string" ? item.color.slice(0, 24) : undefined,
              expr: typeof item.expr === "string" ? item.expr.slice(0, 140) : undefined,
              values: Array.isArray(item.values)
                ? item.values.slice(0, 24).map((v) => Number(v))
                : undefined,
              points: Array.isArray(item.points)
                ? item.points
                    .slice(0, 60)
                    .map((p) => {
                      const pt = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
                      return { x: Number(pt.x), y: Number(pt.y) };
                    })
                    .filter((pt) => Number.isFinite(pt.x) && Number.isFinite(pt.y))
                : undefined,
            };
          })
        : undefined,
      highlights: Array.isArray(obj.highlights)
        ? obj.highlights
            .slice(0, 6)
            .map((h) => {
              const pt = (h && typeof h === "object" ? h : {}) as Record<string, unknown>;
              return {
                x: Number(pt.x),
                y: Number(pt.y),
                label: typeof pt.label === "string" ? pt.label.slice(0, 36) : undefined,
              };
            })
            .filter((pt) => Number.isFinite(pt.x) && Number.isFinite(pt.y))
        : undefined,
    };

    return spec;
  } catch {
    return null;
  }
}

/* ============================================================================
   1. FUNCTION & XY LINE / AREA CHART
   ============================================================================ */

function FunctionOrLineChart({ spec }: { spec: TutorChartSpec }): ReactNode {
  const uid = useId().replace(/:/g, "");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 400;
  const H = 228;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const computed = useMemo(() => {
    const isFunc = spec.type === "function";
    const seriesList: Array<{
      name: string;
      color: string;
      pts: Array<{ x: number; y: number }>;
    }> = [];

    if (isFunc) {
      const xMin = spec.xMin ?? -6;
      const xMax = spec.xMax !== undefined && spec.xMax > xMin ? spec.xMax : xMin + 12;
      const rawSeries =
        spec.series && spec.series.length > 0
          ? spec.series
          : spec.expr
            ? [{ name: spec.expr, expr: spec.expr }]
            : [];

      const steps = 110;
      rawSeries.forEach((s, idx) => {
        if (!s.expr) return;
        const fn = compileSafeMathExpr(s.expr);
        if (!fn) return;
        const pts: Array<{ x: number; y: number }> = [];
        for (let i = 0; i <= steps; i++) {
          const x = xMin + (i / steps) * (xMax - xMin);
          const y = fn(x);
          if (Number.isFinite(y) && Math.abs(y) < 1e6) {
            pts.push({ x, y });
          } else {
            pts.push({ x, y: NaN });
          }
        }
        seriesList.push({
          name: s.name || s.expr,
          color: resolveSeriesColor(s.color, idx),
          pts,
        });
      });

      const finiteYs = seriesList
        .flatMap((s) => s.pts.map((p) => p.y))
        .filter((y) => Number.isFinite(y));
      if (finiteYs.length === 0) return null;

      // Robust bounds (ignore wild asymptote spikes)
      const sortedYs = [...finiteYs].sort((a, b) => a - b);
      const qLow = sortedYs[Math.floor(sortedYs.length * 0.03)];
      const qHigh = sortedYs[Math.ceil(sortedYs.length * 0.97) - 1];
      let yMin = spec.yMin ?? Math.min(qLow, 0);
      let yMax = spec.yMax ?? Math.max(qHigh, 0);
      if (yMax - yMin < 1e-6) {
        yMin -= 5;
        yMax += 5;
      } else {
        const margin = (yMax - yMin) * 0.12;
        if (spec.yMin === undefined) yMin -= margin;
        if (spec.yMax === undefined) yMax += margin;
      }

      return {
        mode: "numeric" as const,
        xMin,
        xMax,
        yMin,
        yMax,
        labels: undefined as string[] | undefined,
        seriesList,
      };
    }

    // Line / Area chart
    const rawSeries =
      spec.series && spec.series.length > 0
        ? spec.series
        : spec.values && spec.values.length > 0
          ? [{ name: spec.yLabel || "Série", values: spec.values }]
          : [];

    const hasPoints = rawSeries.some((s) => s.points && s.points.length > 0);
    if (hasPoints) {
      rawSeries.forEach((s, idx) => {
        if (!s.points || s.points.length === 0) return;
        seriesList.push({
          name: s.name || `Série ${idx + 1}`,
          color: resolveSeriesColor(s.color, idx),
          pts: [...s.points].sort((a, b) => a.x - b.x),
        });
      });
      const allPts = seriesList.flatMap((s) => s.pts);
      if (allPts.length === 0) return null;
      const xMin = spec.xMin ?? Math.min(...allPts.map((p) => p.x));
      let xMax = spec.xMax ?? Math.max(...allPts.map((p) => p.x));
      if (xMax <= xMin) xMax = xMin + 1;
      let yMin = spec.yMin ?? Math.min(0, ...allPts.map((p) => p.y));
      let yMax = spec.yMax ?? Math.max(...allPts.map((p) => p.y));
      if (yMax <= yMin) yMax = yMin + 10;
      else if (spec.yMax === undefined) yMax += (yMax - yMin) * 0.12;

      return {
        mode: "numeric" as const,
        xMin,
        xMax,
        yMin,
        yMax,
        labels: undefined as string[] | undefined,
        seriesList,
      };
    }

    // Category-indexed line/area
    const count = Math.max(
      spec.labels?.length || 0,
      ...rawSeries.map((s) => s.values?.length || 0),
    );
    if (count < 2) return null;
    const labels = Array.from({ length: count }, (_, i) => spec.labels?.[i] ?? String(i + 1));

    rawSeries.forEach((s, idx) => {
      if (!s.values || s.values.length === 0) return;
      seriesList.push({
        name: s.name || `Série ${idx + 1}`,
        color: resolveSeriesColor(s.color, idx),
        pts: s.values.map((v, i) => ({ x: i, y: Number.isFinite(v) ? v : NaN })),
      });
    });

    const finiteYs = seriesList
      .flatMap((s) => s.pts.map((p) => p.y))
      .filter((y) => Number.isFinite(y));
    if (finiteYs.length === 0) return null;

    let yMin = spec.yMin ?? Math.min(0, ...finiteYs);
    let yMax = spec.yMax ?? Math.max(...finiteYs);
    if (yMax <= yMin) yMax = yMin + 10;
    else if (spec.yMax === undefined) yMax += (yMax - yMin) * 0.14;

    return {
      mode: "category" as const,
      xMin: 0,
      xMax: count - 1,
      yMin,
      yMax,
      labels,
      seriesList,
    };
  }, [spec]);

  if (!computed || computed.seriesList.length === 0) return null;

  const { xMin, xMax, yMin, yMax, seriesList, labels } = computed;
  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => padT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

  const yTicks = Array.from({ length: 5 }, (_, i) => yMin + (i / 4) * (yMax - yMin));
  const xTickCount = labels ? Math.min(labels.length, 6) : 5;
  const xTicks = labels
    ? Array.from({ length: xTickCount }, (_, i) => {
        const idx =
          xTickCount === 1
            ? 0
            : Math.round((i / (xTickCount - 1)) * (labels.length - 1));
        return { x: idx, label: labels[idx] };
      })
    : Array.from({ length: 5 }, (_, i) => {
        const val = xMin + (i / 4) * (xMax - xMin);
        return { x: val, label: fmtNum(val) };
      });

  const showZeroX = !labels && xMin < 0 && xMax > 0;
  const showZeroY = yMin < 0 && yMax > 0;

  const primarySeries = seriesList[0];
  const hoverPt =
    hoverIdx !== null && primarySeries.pts[hoverIdx] && Number.isFinite(primarySeries.pts[hoverIdx].y)
      ? primarySeries.pts[hoverIdx]
      : null;

  const buildPath = (pts: Array<{ x: number; y: number }>) => {
    let d = "";
    let penDown = false;
    for (const p of pts) {
      if (!Number.isFinite(p.y) || p.y < yMin - (yMax - yMin) * 2 || p.y > yMax + (yMax - yMin) * 2) {
        penDown = false;
        continue;
      }
      const sx = toX(p.x);
      const sy = Math.min(padT + plotH + 4, Math.max(padT - 4, toY(p.y)));
      d += `${penDown ? "L" : "M"} ${sx.toFixed(1)} ${sy.toFixed(1)} `;
      penDown = true;
    }
    return d.trim();
  };

  return (
    <div className="space-y-1.5">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={spec.title || "Gráfico interativo do Ômega Tutor"}
        className="w-full select-none overflow-visible rounded-xl"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (rect.width <= 0) return;
          const svgX = ((e.clientX - rect.left) / rect.width) * W;
          const norm = Math.min(1, Math.max(0, (svgX - padL) / plotW));
          const targetX = xMin + norm * (xMax - xMin);
          let bestI = 0;
          let bestDist = Infinity;
          primarySeries.pts.forEach((p, idx) => {
            const dist = Math.abs(p.x - targetX);
            if (dist < bestDist) {
              bestDist = dist;
              bestI = idx;
            }
          });
          setHoverIdx(bestI);
        }}
      >
        <defs>
          <clipPath id={`clip-${uid}`}>
            <rect x={padL} y={padT} width={plotW} height={plotH} />
          </clipPath>
          {seriesList.map((s, idx) => (
            <linearGradient key={idx} id={`area-${uid}-${idx}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0.01" />
            </linearGradient>
          ))}
        </defs>

        <rect width={W} height={H} rx="12" fill="#080e1a" />

        {/* Horizontal gridlines + Y labels */}
        {yTicks.map((val, idx) => {
          const sy = toY(val);
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={sy}
                x2={W - padR}
                y2={sy}
                stroke="#1e293b"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 6}
                y={sy + 3}
                textAnchor="end"
                fontSize="9.5"
                fill="#94a3b8"
                fontFamily="ui-monospace, monospace"
              >
                {fmtNum(val)}
              </text>
            </g>
          );
        })}

        {/* Vertical gridlines + X labels */}
        {xTicks.map((tk, idx) => {
          const sx = toX(tk.x);
          return (
            <g key={idx}>
              <line
                x1={sx}
                y1={padT}
                x2={sx}
                y2={padT + plotH}
                stroke="#1e293b"
                strokeOpacity="0.55"
                strokeDasharray="3 3"
              />
              <text
                x={sx}
                y={padT + plotH + 14}
                textAnchor="middle"
                fontSize="9.5"
                fill="#94a3b8"
                fontFamily="ui-monospace, monospace"
              >
                {tk.label.length > 9 ? `${tk.label.slice(0, 8)}…` : tk.label}
              </text>
            </g>
          );
        })}

        {/* Frame axes */}
        <path
          d={`M ${padL} ${padT} V ${padT + plotH} H ${W - padR}`}
          fill="none"
          stroke="#475569"
          strokeWidth="1.4"
        />

        {/* Zero Cartesian axes */}
        {showZeroX ? (
          <line
            x1={toX(0)}
            y1={padT}
            x2={toX(0)}
            y2={padT + plotH}
            stroke="#64748b"
            strokeWidth="1.25"
          />
        ) : null}
        {showZeroY ? (
          <line
            x1={padL}
            y1={toY(0)}
            x2={W - padR}
            y2={toY(0)}
            stroke="#64748b"
            strokeWidth="1.25"
          />
        ) : null}

        {/* Axis titles */}
        {spec.xLabel ? (
          <text x={padL + plotW / 2} y={H - 5} textAnchor="middle" fontSize="9.5" fill="#cbd5e1" fontWeight="600">
            {spec.xLabel}
          </text>
        ) : null}
        {spec.yLabel ? (
          <text x={padL + 4} y={padT - 5} textAnchor="start" fontSize="9.5" fill="#cbd5e1" fontWeight="600">
            {spec.yLabel}
          </text>
        ) : null}

        {/* Curves + Area fill */}
        <g clipPath={`url(#clip-${uid})`}>
          {seriesList.map((s, idx) => {
            const pathD = buildPath(s.pts);
            if (!pathD) return null;
            const finitePts = s.pts.filter((p) => Number.isFinite(p.y));
            const baseY = showZeroY ? toY(0) : padT + plotH;
            const showArea = spec.type === "area" || (spec.type === "line" && seriesList.length === 1);
            const areaD =
              showArea && finitePts.length >= 2
                ? `${pathD} L ${toX(finitePts[finitePts.length - 1].x).toFixed(1)} ${baseY.toFixed(1)} L ${toX(finitePts[0].x).toFixed(1)} ${baseY.toFixed(1)} Z`
                : null;

            return (
              <g key={idx}>
                {areaD ? <path d={areaD} fill={`url(#area-${uid}-${idx})`} /> : null}
                <path
                  d={pathD}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {spec.type !== "function" && finitePts.length <= 16
                  ? finitePts.map((pt, pi) => (
                      <circle
                        key={pi}
                        cx={toX(pt.x)}
                        cy={toY(pt.y)}
                        r="3"
                        fill="#080e1a"
                        stroke={s.color}
                        strokeWidth="2"
                      />
                    ))
                  : null}
              </g>
            );
          })}

          {/* Highlighted key points (roots, vertex, intersection) */}
          {spec.highlights?.map((hp, hi) => {
            const sx = toX(hp.x);
            const sy = toY(hp.y);
            if (sx < padL - 2 || sx > W - padR + 2 || sy < padT - 2 || sy > padT + plotH + 2) {
              return null;
            }
            const labelRight = sx < padL + plotW * 0.65;
            return (
              <g key={hi}>
                <circle cx={sx} cy={sy} r="4.2" fill="#facc15" stroke="#080e1a" strokeWidth="1.5" />
                {hp.label ? (
                  <text
                    x={labelRight ? sx + 7 : sx - 7}
                    y={sy - 6}
                    textAnchor={labelRight ? "start" : "end"}
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#fef08a"
                  >
                    {hp.label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </g>

        {/* Interactive hover crosshair & tooltip */}
        {hoverPt ? (
          <g pointerEvents="none">
            <line
              x1={toX(hoverPt.x)}
              y1={padT}
              x2={toX(hoverPt.x)}
              y2={padT + plotH}
              stroke="#facc15"
              strokeOpacity="0.55"
              strokeDasharray="3 3"
            />
            <circle
              cx={toX(hoverPt.x)}
              cy={Math.min(padT + plotH, Math.max(padT, toY(hoverPt.y)))}
              r="4.5"
              fill={primarySeries.color}
              stroke="#ffffff"
              strokeWidth="1.8"
            />
            <g
              transform={`translate(${Math.min(W - 118, Math.max(padL + 6, toX(hoverPt.x) - 52))}, ${padT + 4})`}
            >
              <rect
                width="108"
                height="22"
                rx="6"
                fill="#0f172a"
                fillOpacity="0.94"
                stroke="#facc15"
                strokeOpacity="0.55"
              />
              <text
                x="54"
                y="14"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="#f8fafc"
                fontFamily="ui-monospace, monospace"
              >
                {labels ? `${labels[hoverPt.x] || hoverPt.x}: ${fmtNum(hoverPt.y)}` : `(${fmtNum(hoverPt.x)}; ${fmtNum(hoverPt.y)})`}
              </text>
            </g>
          </g>
        ) : null}
      </svg>

      {/* Series legend */}
      {seriesList.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-0.5 text-[10.5px] text-text-soft">
          {seriesList.map((s, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              <span className="font-mono text-[10px]">{s.name}</span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
   2. BAR CHART (Portal rounded vertical bars matching statistics-visual.tsx)
   ============================================================================ */

function BarChart({ spec }: { spec: TutorChartSpec }): ReactNode {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const rawSeries = useMemo(() => {
    if (spec.series && spec.series.length > 0) {
      return spec.series
        .filter((s) => s.values && s.values.length > 0)
        .map((s, idx) => ({
          name: s.name || `Série ${idx + 1}`,
          color: resolveSeriesColor(s.color, idx),
          values: s.values!,
        }));
    }
    if (spec.values && spec.values.length > 0) {
      return [
        {
          name: spec.yLabel || "Valor",
          color: PORTAL_PALETTE[0],
          values: spec.values,
        },
      ];
    }
    return [];
  }, [spec]);

  const count = Math.max(spec.labels?.length || 0, ...rawSeries.map((s) => s.values.length));
  if (rawSeries.length === 0 || count === 0) return null;

  const labels = Array.from({ length: count }, (_, i) => spec.labels?.[i] ?? `#${i + 1}`);
  const allVals = rawSeries.flatMap((s) => s.values).filter((v) => Number.isFinite(v));
  if (allVals.length === 0) return null;

  const W = 400;
  const H = 222;
  const padL = 42;
  const padR = 16;
  const padT = 22;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxVal = spec.yMax ?? Math.max(...allVals, 1) * 1.15;
  const minVal = spec.yMin ?? Math.min(0, ...allVals);
  const range = Math.max(maxVal - minVal, 1);

  const toY = (v: number) => padT + plotH - ((v - minVal) / range) * plotH;
  const zeroY = toY(Math.max(minVal, 0));

  const groupW = plotW / count;
  const barGap = 4;
  const innerGroupW = groupW * 0.72;
  const barW = Math.max(8, (innerGroupW - barGap * (rawSeries.length - 1)) / rawSeries.length);

  const yTicks = Array.from({ length: 4 }, (_, i) => minVal + (i / 3) * range);

  return (
    <div className="space-y-1.5">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={spec.title || "Gráfico de barras do Ômega Tutor"}
        className="w-full select-none rounded-xl"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <rect width={W} height={H} rx="12" fill="#080e1a" />

        {yTicks.map((val, idx) => {
          const sy = toY(val);
          return (
            <g key={idx}>
              <line x1={padL} y1={sy} x2={W - padR} y2={sy} stroke="#1e293b" strokeDasharray="3 3" />
              <text
                x={padL - 6}
                y={sy + 3}
                textAnchor="end"
                fontSize="9.5"
                fill="#94a3b8"
                fontFamily="ui-monospace, monospace"
              >
                {fmtNum(val)}
              </text>
            </g>
          );
        })}

        <path
          d={`M ${padL} ${padT} V ${padT + plotH} H ${W - padR}`}
          fill="none"
          stroke="#475569"
          strokeWidth="1.4"
        />

        {labels.map((lbl, gi) => {
          const groupStartX = padL + gi * groupW + (groupW - innerGroupW) / 2;
          const isHovered = hoverIdx === gi;

          return (
            <g key={gi} onMouseEnter={() => setHoverIdx(gi)}>
              <rect
                x={padL + gi * groupW}
                y={padT}
                width={groupW}
                height={plotH}
                fill={isHovered ? "#ffffff" : "transparent"}
                fillOpacity={isHovered ? 0.04 : 0}
              />
              {rawSeries.map((s, si) => {
                const val = s.values[gi] ?? 0;
                const yVal = toY(val);
                const top = Math.min(yVal, zeroY);
                const h = Math.max(2, Math.abs(zeroY - yVal));
                const bx = groupStartX + si * (barW + barGap);
                const barColor =
                  rawSeries.length === 1 ? PORTAL_PALETTE[gi % PORTAL_PALETTE.length] : s.color;

                return (
                  <g key={si}>
                    <rect
                      x={bx}
                      y={top}
                      width={barW}
                      height={h}
                      rx="5"
                      fill={barColor}
                      fillOpacity={isHovered ? 1 : 0.88}
                    />
                    {count <= 8 || isHovered ? (
                      <text
                        x={bx + barW / 2}
                        y={top - 4}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill={isHovered ? "#fef08a" : "#cbd5e1"}
                        fontFamily="ui-monospace, monospace"
                      >
                        {fmtNum(val)}
                      </text>
                    ) : null}
                  </g>
                );
              })}

              <text
                x={padL + gi * groupW + groupW / 2}
                y={padT + plotH + 15}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight={isHovered ? "700" : "500"}
                fill={isHovered ? "#f8fafc" : "#94a3b8"}
              >
                {lbl.length > 10 ? `${lbl.slice(0, 9)}…` : lbl}
              </text>
            </g>
          );
        })}

        {spec.xLabel ? (
          <text x={padL + plotW / 2} y={H - 5} textAnchor="middle" fontSize="9.5" fill="#cbd5e1" fontWeight="600">
            {spec.xLabel}
          </text>
        ) : null}
        {spec.yLabel ? (
          <text x={padL + 4} y={padT - 6} textAnchor="start" fontSize="9.5" fill="#cbd5e1" fontWeight="600">
            {spec.yLabel}
          </text>
        ) : null}
      </svg>

      {rawSeries.length > 1 ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-0.5 text-[10.5px] text-text-soft">
          {rawSeries.map((s, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
              <span>{s.name}</span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
   3. DONUT / PIE CHART
   ============================================================================ */

function DonutChart({ spec }: { spec: TutorChartSpec }): ReactNode {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const vals =
    spec.values && spec.values.length > 0
      ? spec.values
      : spec.series?.[0]?.values || [];
  const clean = vals
    .map((v, i) => ({
      label: spec.labels?.[i] || `Item ${i + 1}`,
      value: Math.max(0, Number(v) || 0),
      color: PORTAL_PALETTE[i % PORTAL_PALETTE.length],
    }))
    .filter((d) => d.value > 0);

  const total = clean.reduce((acc, d) => acc + d.value, 0);
  if (clean.length === 0 || total <= 0) return null;

  const cx = 86;
  const cy = 86;
  const r = 60;
  const strokeW = 24;
  const circ = 2 * Math.PI * r;

  let offset = 0;
  const slices = clean.map((d) => {
    const frac = d.value / total;
    const len = frac * circ;
    const item = { ...d, frac, len, dashOffset: -offset };
    offset += len;
    return item;
  });

  const active = hoverIdx !== null ? slices[hoverIdx] : null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#080e1a] p-3">
      <svg
        viewBox="0 0 172 172"
        role="img"
        aria-label={spec.title || "Gráfico de setores do Ômega Tutor"}
        className="h-36 w-36 shrink-0 select-none"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <g transform={`rotate(-90 ${cx} ${cy})`}>
          {slices.map((s, idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={hoverIdx === idx ? strokeW + 4 : strokeW}
              strokeDasharray={`${Math.max(1, s.len - 1.5)} ${circ}`}
              strokeDashoffset={s.dashOffset}
              className="cursor-pointer transition-[stroke-width] duration-150"
              onMouseEnter={() => setHoverIdx(idx)}
            />
          ))}
        </g>
        <text
          x={cx}
          y={cy - 2}
          textAnchor="middle"
          fontSize="14"
          fontWeight="800"
          fill="#f8fafc"
          fontFamily="ui-monospace, monospace"
        >
          {active ? `${Math.round(active.frac * 100)}%` : fmtNum(total)}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize="9.5" fill="#94a3b8">
          {active ? active.label.slice(0, 12) : "Total"}
        </text>
      </svg>

      <div className="min-w-[130px] flex-1 space-y-1.5">
        {slices.map((s, idx) => (
          <div
            key={idx}
            onMouseEnter={() => setHoverIdx(idx)}
            onMouseLeave={() => setHoverIdx(null)}
            className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px] transition-colors ${
              hoverIdx === idx ? "bg-white/10 text-white" : "text-slate-300"
            }`}
          >
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="truncate">{s.label}</span>
            </span>
            <span className="shrink-0 font-mono text-[10.5px] font-semibold text-slate-200">
              {Math.round(s.frac * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   WRAPPER CARD (Portal Visual Identity)
   ============================================================================ */

export function TutorChart({ spec }: { spec: TutorChartSpec }): ReactNode {
  let body: ReactNode = null;
  if (spec.type === "bar") {
    body = <BarChart spec={spec} />;
  } else if (spec.type === "pie" || spec.type === "donut") {
    body = <DonutChart spec={spec} />;
  } else {
    body = <FunctionOrLineChart spec={spec} />;
  }

  if (!body) return null;

  return (
    <figure
      data-testid="omega-tutor-chart"
      className="my-2.5 rounded-xl border border-line-strong bg-deep/90 p-2.5 shadow-card"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          {spec.title ? (
            <figcaption className="text-[12px] font-semibold leading-snug text-text">
              {spec.title}
            </figcaption>
          ) : null}
          {spec.subtitle ? (
            <p className="mt-0.5 text-[10.5px] text-text-muted">{spec.subtitle}</p>
          ) : null}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-exatas/40 bg-exatas/10 px-1.5 py-0.5 text-[9.5px] font-semibold text-text-soft">
          <BarChart3 size={10} aria-hidden="true" className="text-exatas" />
          Gráfico
        </span>
      </div>
      {body}
    </figure>
  );
}
