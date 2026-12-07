"use client";

import { useState } from "react";

import {
  formatCurrency,
  formatNumber,
  formatPercent,
  isPositive,
  parseNumber,
  periodLabels,
  periodOptions,
  simpleInterest,
  type PeriodUnit,
} from "@/lib/finance";
import { NumberField, SelectField } from "./fields";
import { Formula, MathDetails, ResultPanel, ResultRows } from "./result";

const unitPlural: Record<PeriodUnit, string> = { dia: "dias", mes: "meses", ano: "anos" };

export function SimpleInterestCalculator() {
  const [capital, setCapital] = useState("5.000,00");
  const [rate, setRate] = useState("1,5");
  const [periods, setPeriods] = useState("12");
  const [unit, setUnit] = useState<PeriodUnit>("mes");

  const c = parseNumber(capital);
  const i = parseNumber(rate) / 100;
  const t = parseNumber(periods);

  const valid = isPositive(c, t) && Number.isFinite(i) && i >= 0;
  const result = valid ? simpleInterest(c, i, t) : null;

  const capitalError =
    capital.trim().length > 0 && !(c > 0) ? "Informe um capital maior que zero." : undefined;
  const rateError =
    rate.trim().length > 0 && !(Number.isFinite(i) && i >= 0)
      ? "Use uma taxa igual ou maior que zero."
      : undefined;
  const periodsError =
    periods.trim().length > 0 && !(t > 0) ? "Informe um tempo maior que zero." : undefined;

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          id="js-capital"
          label="Capital inicial"
          value={capital}
          onChange={setCapital}
          prefix="R$"
          placeholder="5.000,00"
          error={capitalError}
        />
        <NumberField
          id="js-taxa"
          label={`Taxa de juros (${periodLabels[unit]})`}
          value={rate}
          onChange={setRate}
          suffix="%"
          placeholder="1,5"
          error={rateError}
          hint="Taxa e tempo precisam usar o mesmo período."
        />
        <NumberField
          id="js-tempo"
          label={`Tempo (${unitPlural[unit]})`}
          value={periods}
          onChange={setPeriods}
          placeholder="12"
          error={periodsError}
        />
        <SelectField
          id="js-periodo"
          label="Período da taxa"
          value={unit}
          onChange={setUnit}
          options={periodOptions.map((option) => ({ value: option.value, label: option.label }))}
        />
      </div>

      <div className="mt-5">
        <ResultPanel
          label="Montante final"
          value={result ? formatCurrency(result.total) : "—"}
          caption={
            result
              ? `${formatCurrency(result.principal)} de capital + ${formatCurrency(result.interest)} de juros`
              : "Preencha os campos para ver o resultado."
          }
        >
          <ResultRows
            rows={[
              { label: "Juros acumulados", value: result ? formatCurrency(result.interest) : "—" },
              {
                label: `Juros em cada ${unit === "ano" ? "ano" : unit === "dia" ? "dia" : "mês"}`,
                value: result ? formatCurrency(result.interestPerPeriod) : "—",
                strong: true,
              },
              {
                label: "Juros sobre o capital",
                value: result ? formatPercent(i * t, 2) : "—",
              },
              {
                label: "Capital + juros",
                value: result ? formatCurrency(result.total) : "—",
                strong: true,
              },
            ]}
          />
        </ResultPanel>
      </div>

      <MathDetails>
        <p>Juro simples: a taxa incide sempre sobre o capital inicial.</p>
        <Formula>J = C × i × t = {result ? `${formatNumber(c)} × ${formatNumber(i, 6)} × ${formatNumber(t)}` : "C × i × t"}</Formula>
        <Formula>M = C + J = {result ? `${formatNumber(c)} + ${formatNumber(result.interest)}` : "C + J"}</Formula>
        <p>
          Em {result ? formatNumber(t) : "t"} {unitPlural[unit]}, o juro total é{" "}
          {result ? formatCurrency(result.interest) : "—"}.
        </p>
      </MathDetails>
    </div>
  );
}
