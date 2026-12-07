"use client";

import { useState } from "react";

import {
  formatCurrency,
  formatNumber,
  formatPercent,
  growthSeries,
  isPositive,
  parseNumber,
  simpleInterest,
  compoundInterest,
} from "@/lib/finance";
import { NumberField } from "./fields";
import { ResultRows } from "./result";

const W = 360;
const H = 168;
const PAD = 10;

function buildPath(points: { period: number; value: number }[], maxPeriod: number, min: number, max: number) {
  const span = max - min || 1;
  return points
    .map((point, index) => {
      const x = PAD + (point.period / maxPeriod) * (W - PAD * 2);
      const y = H - PAD - ((point.value - min) / span) * (H - PAD * 2);
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function ComparisonCalculator() {
  const [capital, setCapital] = useState("5.000,00");
  const [rate, setRate] = useState("1,5");
  const [periods, setPeriods] = useState("24");

  const c = parseNumber(capital);
  const i = parseNumber(rate) / 100;
  const t = parseNumber(periods);
  const valid = isPositive(c, t) && Number.isFinite(i) && i >= 0;

  const simple = valid ? simpleInterest(c, i, t) : null;
  const compound = valid ? compoundInterest(c, i, t) : null;
  const difference = simple && compound ? compound.total - simple.total : 0;

  const min = c;
  const max = compound ? compound.total : c;
  const simpleSeries = valid ? growthSeries(c, i, t, "simple") : [];
  const compoundSeries = valid ? growthSeries(c, i, t, "compound") : [];

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField
          id="cmp-capital"
          label="Capital inicial"
          value={capital}
          onChange={setCapital}
          prefix="R$"
          hint="Valor aplicado no início."
        />
        <NumberField
          id="cmp-taxa"
          label="Taxa ao mês"
          value={rate}
          onChange={setRate}
          suffix="%"
        />
        <NumberField
          id="cmp-tempo"
          label="Tempo (meses)"
          value={periods}
          onChange={setPeriods}
        />
      </div>

      {valid && simple && compound ? (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-surface-2/60 p-4">
              <p className="text-label uppercase text-text-muted">Juros simples</p>
              <p className="mt-1.5 font-display text-h2 tabular-nums text-text">
                {formatCurrency(simple.total)}
              </p>
              <p className="mt-1 text-sm text-text-soft">{formatCurrency(simple.interest)} de juros</p>
            </div>
            <div
              className="rounded-lg border p-4"
              style={{
                borderColor: "color-mix(in srgb, var(--accent) 35%, transparent)",
                backgroundColor: "color-mix(in srgb, var(--accent) 8%, transparent)",
              }}
            >
              <p className="text-label uppercase text-[var(--accent-text)]">Juros compostos</p>
              <p className="mt-1.5 font-display text-h2 tabular-nums text-text">
                {formatCurrency(compound.total)}
              </p>
              <p className="mt-1 text-sm text-text-soft">{formatCurrency(compound.interest)} de juros</p>
            </div>
          </div>

          <figure className="mt-5">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label={`Comparação em ${formatNumber(t)} meses: juros simples chegam a ${formatCurrency(
                simple.total,
              )} e compostos a ${formatCurrency(compound.total)}.`}
              className="h-auto w-full"
            >
              <title>Montante no tempo: juros simples x compostos</title>
              {[0.25, 0.5, 0.75].map((fraction) => (
                <line
                  key={fraction}
                  x1={PAD}
                  x2={W - PAD}
                  y1={H - PAD - fraction * (H - PAD * 2)}
                  y2={H - PAD - fraction * (H - PAD * 2)}
                  stroke="var(--line)"
                  strokeWidth="1"
                />
              ))}
              <line x1={PAD} x2={W - PAD} y1={H - PAD} y2={H - PAD} stroke="var(--line-strong)" strokeWidth="1" />
              <path
                d={buildPath(simpleSeries, t, min, max)}
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <path
                d={buildPath(compoundSeries, t, min, max)}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <text x={PAD} y={H - 2} fontSize="10" fill="var(--text-faint)">
                0
              </text>
              <text x={W - PAD} y={H - 2} fontSize="10" fill="var(--text-faint)" textAnchor="end">
                {formatNumber(t)} meses
              </text>
              <text x={PAD + 4} y={PAD + 10} fontSize="10" fill="var(--text-muted)">
                {formatCurrency(max)}
              </text>
            </svg>
            <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-0.5 w-4 border-t-2 border-dashed border-text-muted" />
                Simples
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-[var(--accent)]" />
                Compostos
              </span>
            </figcaption>
          </figure>

          <div className="mt-4">
            <ResultRows
              rows={[
                {
                  label: "Diferença a favor dos compostos",
                  value: formatCurrency(difference),
                  strong: true,
                },
                {
                  label: "Vantagem relativa",
                  value: simple.total > 0 ? formatPercent(difference / simple.total, 2) : "—",
                },
                {
                  label: "Juros sobre juros",
                  value: formatCurrency(Math.max(0, compound.interestOnInterest)),
                },
              ]}
            />
          </div>
        </>
      ) : (
        <p className="mt-5 text-sm text-text-muted">
          Informe capital, taxa e tempo para comparar os dois regimes.
        </p>
      )}
    </div>
  );
}
