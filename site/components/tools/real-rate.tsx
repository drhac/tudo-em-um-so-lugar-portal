"use client";

import { useState } from "react";

import {
  formatNumber,
  formatPercent,
  parseNumber,
  periodOptions,
  realRate,
  type PeriodUnit,
} from "@/lib/finance";
import { NumberField, SelectField } from "./fields";
import { Formula, MathDetails, ResultPanel, ResultRows } from "./result";

const shortUnit: Record<PeriodUnit, string> = { dia: "ao dia", mes: "ao mês", ano: "ao ano" };

export function RealRateCalculator() {
  const [nominal, setNominal] = useState("10");
  const [inflation, setInflation] = useState("4");
  const [unit, setUnit] = useState<PeriodUnit>("ano");

  const nominalValue = parseNumber(nominal) / 100;
  const inflationValue = parseNumber(inflation) / 100;
  const valid =
    Number.isFinite(nominalValue) &&
    Number.isFinite(inflationValue) &&
    nominalValue > -1 &&
    inflationValue > -1;

  const real = valid ? realRate(nominalValue, inflationValue) : NaN;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          id="real-nominal"
          label={`Rendimento nominal (${shortUnit[unit]})`}
          value={nominal}
          onChange={setNominal}
          suffix="%"
        />
        <NumberField
          id="real-inflacao"
          label={`Inflação (${shortUnit[unit]})`}
          value={inflation}
          onChange={setInflation}
          suffix="%"
        />
        <SelectField
          id="real-periodo"
          label="Período das duas taxas"
          value={unit}
          onChange={setUnit}
          options={periodOptions.map((option) => ({ value: option.value, label: option.label }))}
          hint="As duas taxas precisam estar no mesmo período."
        />
      </div>

      <div className="mt-5">
        <ResultPanel
          label={`Ganho real ${shortUnit[unit]}`}
          value={valid ? formatPercent(real, 4) : "—"}
          caption={
            valid
              ? real >= 0
                ? `Seu dinheiro ganha ${formatNumber(real * 100, 2)}% de poder de compra no período.`
                : `Você perde ${formatNumber(Math.abs(real) * 100, 2)}% de poder de compra no período.`
              : "Informe taxas maiores que −100%."
          }
        >
          <ResultRows
            rows={[
              { label: "Rendimento nominal", value: valid ? formatPercent(nominalValue, 2) : "—" },
              { label: "Inflação", value: valid ? formatPercent(inflationValue, 2) : "—" },
              {
                label: "Rendimento real",
                value: valid ? formatPercent(real, 4) : "—",
                strong: true,
              },
              {
                label: "Poder de compra após 1 período",
                value: valid ? formatNumber((1 + real) * 100, 2) : "—",
              },
            ]}
          />
        </ResultPanel>
      </div>

      <MathDetails>
        <p>Não basta subtrair a inflação da taxa nominal: o correto é dividir os fatores.</p>
        <Formula>(1 + real) = (1 + nominal) / (1 + inflação)</Formula>
        <p>
          Exemplo clássico: 10% de rendimento com 4% de inflação deixam{" "}
          {valid ? formatPercent(real, 2) : "—"} de ganho real — não 6%.
        </p>
      </MathDetails>
    </div>
  );
}
