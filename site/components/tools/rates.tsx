"use client";

import { useState } from "react";

import {
  equivalentRate,
  formatNumber,
  formatPercent,
  parseNumber,
  periodLabels,
  periodOptions,
  rateTable,
  type PeriodUnit,
} from "@/lib/finance";
import { NumberField, SelectField } from "./fields";
import { Formula, MathDetails, ResultPanel, ResultRows } from "./result";

const shortUnit: Record<PeriodUnit, string> = { dia: "ao dia", mes: "ao mês", ano: "ao ano" };

export function RateCalculator() {
  const [rate, setRate] = useState("1");
  const [from, setFrom] = useState<PeriodUnit>("mes");
  const [to, setTo] = useState<PeriodUnit>("ano");

  const value = parseNumber(rate) / 100;
  const valid = Number.isFinite(value) && value > -1;
  const converted = valid ? equivalentRate(value, from, to) : NaN;
  const table = valid ? rateTable(value, from) : null;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          id="taxa-valor"
          label={`Taxa ${shortUnit[from]}`}
          value={rate}
          onChange={setRate}
          suffix="%"
          hint="Ex.: 1 significa 1%."
        />
        <SelectField
          id="taxa-origem"
          label="Período de origem"
          value={from}
          onChange={setFrom}
          options={periodOptions.map((option) => ({ value: option.value, label: option.label }))}
        />
        <SelectField
          id="taxa-destino"
          label="Período de destino"
          value={to}
          onChange={setTo}
          options={periodOptions.map((option) => ({ value: option.value, label: option.label }))}
        />
      </div>

      <div className="mt-5">
        <ResultPanel
          label={`Taxa equivalente ${shortUnit[to]}`}
          value={valid ? formatPercent(converted, 4) : "—"}
          caption={
            valid
              ? `Fator de multiplicação de ${formatNumber(1 + converted, 6)} por ${shortUnit[to]}`
              : "Informe uma taxa maior que −100%."
          }
        >
          {table ? (
            <ResultRows
              rows={[
                { label: "Ao dia", value: formatPercent(table.dia, 4) },
                { label: "Ao mês", value: formatPercent(table.mes, 4), strong: to === "mes" || from === "mes" },
                { label: "Ao ano", value: formatPercent(table.ano, 4), strong: to === "ano" || from === "ano" },
                {
                  label: "Fator em 12 meses",
                  value: formatNumber(Math.pow(1 + table.mes, 12), 6),
                },
              ]}
            />
          ) : null}
        </ResultPanel>
      </div>

      <MathDetails>
        <p>Equivalência composta: a taxa muda, o rendimento no mesmo intervalo de tempo não.</p>
        <Formula>
          (1 + i_destino) = (1 + i_origem)^(dias_destino / dias_origem)
        </Formula>
        <p>
          Convenção desta ferramenta: dia = 1, mês = 30 e ano = 360 dias. Assim, 1% ao mês vira{" "}
          {valid ? formatPercent(equivalentRate(0.01, "mes", "ano"), 2) : "—"} ao ano, e não 12%.
        </p>
        <p>
          Período de origem: {periodLabels[from]}; destino: {periodLabels[to]}. Mesma unidade devolve
          a própria taxa.
        </p>
      </MathDetails>
    </div>
  );
}
