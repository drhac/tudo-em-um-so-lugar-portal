"use client";

import { useState } from "react";

import {
  applyPercent,
  formatCurrency,
  formatNumber,
  formatPercent,
  parseNumber,
  percentChange,
  percentOf,
} from "@/lib/finance";
import { NumberField, Segmented } from "./fields";
import { Formula, MathDetails, ResultPanel, ResultRows } from "./result";

type Mode = "variacao" | "aplicar" | "parte";

const modes: { value: Mode; label: string }[] = [
  { value: "variacao", label: "Variação" },
  { value: "aplicar", label: "Aumento / desconto" },
  { value: "parte", label: "Parte de um total" },
];

export function PercentageCalculator() {
  const [mode, setMode] = useState<Mode>("variacao");

  const [initial, setInitial] = useState("200,00");
  const [final, setFinal] = useState("250,00");
  const [base, setBase] = useState("1.000,00");
  const [percent, setPercent] = useState("15");
  const [total, setTotal] = useState("1.200,00");
  const [share, setShare] = useState("12,5");

  const a = parseNumber(initial);
  const b = parseNumber(final);
  const baseValue = parseNumber(base);
  const percentValue = parseNumber(percent) / 100;
  const totalValue = parseNumber(total);
  const shareValue = parseNumber(share) / 100;

  const changeValid = Number.isFinite(a) && Number.isFinite(b) && a !== 0;
  const change = changeValid ? percentChange(a, b) : NaN;

  const applyValid = Number.isFinite(baseValue) && Number.isFinite(percentValue);
  const applied = applyValid ? applyPercent(baseValue, percentValue) : NaN;
  const adjustment = applyValid ? baseValue * percentValue : NaN;

  const partValid = Number.isFinite(totalValue) && Number.isFinite(shareValue);
  const part = partValid ? percentOf(totalValue, shareValue) : NaN;

  return (
    <div>
      <Segmented label="O que você quer calcular" value={mode} onChange={setMode} options={modes} />

      {mode === "variacao" ? (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              id="pct-inicial"
              label="Valor inicial"
              value={initial}
              onChange={setInitial}
              prefix="R$"
            />
            <NumberField
              id="pct-final"
              label="Valor final"
              value={final}
              onChange={setFinal}
              prefix="R$"
            />
          </div>

          <div className="mt-5">
            <ResultPanel
              label="Variação percentual"
              value={changeValid ? formatPercent(change, 2) : "—"}
              caption={
                changeValid
                  ? change >= 0
                    ? `Aumento de ${formatCurrency(b - a)}`
                    : `Queda de ${formatCurrency(a - b)}`
                  : "Preencha os dois valores (o inicial não pode ser zero)."
              }
            >
              <ResultRows
                rows={[
                  { label: "Valor inicial", value: changeValid ? formatCurrency(a) : "—" },
                  { label: "Valor final", value: changeValid ? formatCurrency(b) : "—" },
                  {
                    label: "Diferença absoluta",
                    value: changeValid ? formatCurrency(b - a) : "—",
                    strong: true,
                  },
                  {
                    label: "Fator de multiplicação",
                    value: changeValid ? formatNumber(b / a, 4) : "—",
                  },
                ]}
              />
            </ResultPanel>
          </div>

          <MathDetails>
            <p>Variação percentual entre dois valores.</p>
            <Formula>Δ% = (final − inicial) / inicial × 100</Formula>
            <p>
              Um aumento de 20% e depois um desconto de 20% não voltam ao valor original — por isso
              a variação sempre usa o valor de referência certo.
            </p>
          </MathDetails>
        </div>
      ) : null}

      {mode === "aplicar" ? (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              id="pct-base"
              label="Valor base"
              value={base}
              onChange={setBase}
              prefix="R$"
            />
            <NumberField
              id="pct-percentual"
              label="Percentual"
              value={percent}
              onChange={setPercent}
              suffix="%"
              hint="Use valor negativo para desconto, por exemplo -20."
            />
          </div>

          <div className="mt-5">
            <ResultPanel
              label="Resultado"
              value={applyValid ? formatCurrency(applied) : "—"}
              caption={
                applyValid
                  ? `${percentValue >= 0 ? "Aumento" : "Desconto"} de ${formatCurrency(Math.abs(adjustment))}`
                  : "Preencha valor e percentual."
              }
            >
              <ResultRows
                rows={[
                  { label: "Valor original", value: applyValid ? formatCurrency(baseValue) : "—" },
                  {
                    label: percentValue >= 0 ? "Valor do aumento" : "Valor do desconto",
                    value: applyValid ? formatCurrency(Math.abs(adjustment)) : "—",
                  },
                  {
                    label: "Fator aplicado",
                    value: applyValid ? formatNumber(1 + percentValue, 4) : "—",
                  },
                  {
                    label: "Valor final",
                    value: applyValid ? formatCurrency(applied) : "—",
                    strong: true,
                  },
                ]}
              />
            </ResultPanel>
          </div>

          <MathDetails>
            <Formula>final = base × (1 + i)</Formula>
            <p>i positivo aumenta; i negativo desconta. 15% de aumento → fator 1,15; 15% de desconto → fator 0,85.</p>
          </MathDetails>
        </div>
      ) : null}

      {mode === "parte" ? (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              id="pct-total"
              label="Total"
              value={total}
              onChange={setTotal}
              prefix="R$"
            />
            <NumberField
              id="pct-share"
              label="Percentual"
              value={share}
              onChange={setShare}
              suffix="%"
            />
          </div>

          <div className="mt-5">
            <ResultPanel
              label="Parte correspondente"
              value={partValid ? formatCurrency(part) : "—"}
              caption={
                partValid
                  ? `Restam ${formatCurrency(totalValue - part)} do total`
                  : "Preencha total e percentual."
              }
            >
              <ResultRows
                rows={[
                  { label: "Total", value: partValid ? formatCurrency(totalValue) : "—" },
                  { label: "Parte", value: partValid ? formatCurrency(part) : "—", strong: true },
                  {
                    label: "Restante",
                    value: partValid ? formatCurrency(totalValue - part) : "—",
                  },
                ]}
              />
            </ResultPanel>
          </div>

          <MathDetails>
            <Formula>parte = total × (percentual / 100)</Formula>
          </MathDetails>
        </div>
      ) : null}
    </div>
  );
}
