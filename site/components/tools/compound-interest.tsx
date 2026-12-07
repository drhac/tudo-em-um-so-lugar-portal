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
  compoundInterest,
  type PeriodUnit,
} from "@/lib/finance";
import { NumberField, SelectField } from "./fields";
import { Formula, MathDetails, ResultPanel, ResultRows } from "./result";

const unitPlural: Record<PeriodUnit, string> = { dia: "dias", mes: "meses", ano: "anos" };

export function CompoundInterestCalculator() {
  const [capital, setCapital] = useState("5.000,00");
  const [rate, setRate] = useState("1,5");
  const [periods, setPeriods] = useState("12");
  const [unit, setUnit] = useState<PeriodUnit>("mes");

  const c = parseNumber(capital);
  const i = parseNumber(rate) / 100;
  const t = parseNumber(periods);

  const valid = isPositive(c, t) && Number.isFinite(i) && i >= 0;
  const result = valid ? compoundInterest(c, i, t) : null;

  const rows =
    valid && result
      ? Array.from({ length: Math.min(Math.round(t), 12) }, (_, index) => {
          const period = index + 1;
          const total = c * Math.pow(1 + i, period);
          return { period, total, interest: total - c };
        })
      : [];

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
          id="jc-capital"
          label="Capital inicial"
          value={capital}
          onChange={setCapital}
          prefix="R$"
          placeholder="5.000,00"
          error={capitalError}
        />
        <NumberField
          id="jc-taxa"
          label={`Taxa de juros (${periodLabels[unit]})`}
          value={rate}
          onChange={setRate}
          suffix="%"
          placeholder="1,5"
          error={rateError}
          hint="Taxa e tempo precisam usar o mesmo período."
        />
        <NumberField
          id="jc-tempo"
          label={`Tempo (${unitPlural[unit]})`}
          value={periods}
          onChange={setPeriods}
          placeholder="12"
          error={periodsError}
        />
        <SelectField
          id="jc-periodo"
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
              ? `${formatCurrency(result.interest)} de juros — ${formatPercent(result.effectiveRate, 2)} no período`
              : "Preencha os campos para ver o resultado."
          }
        >
          <ResultRows
            rows={[
              { label: "Juros acumulados", value: result ? formatCurrency(result.interest) : "—" },
              {
                label: "Juros sobre juros",
                value: result ? formatCurrency(Math.max(0, result.interestOnInterest)) : "—",
                strong: true,
              },
              {
                label: "Capital inicial",
                value: result ? formatCurrency(result.principal) : "—",
              },
              {
                label: "Taxa efetiva no período",
                value: result ? formatPercent(result.effectiveRate, 2) : "—",
                strong: true,
              },
            ]}
          />
        </ResultPanel>
      </div>

      <MathDetails>
        <p>Juros compostos: a cada período, o juro rende junto com o capital.</p>
        <Formula>
          M = C × (1 + i)^t = {result ? `${formatNumber(c)} × (1 + ${formatNumber(i, 6)})^${formatNumber(t)}` : "C × (1 + i)^t"}
        </Formula>
        <Formula>J = M − C = {result ? `${formatNumber(result.total)} − ${formatNumber(c)}` : "M − C"}</Formula>
        <p>
          &quot;Juros sobre juros&quot; é a diferença para o regime simples — só existe porque o
          rendimento também passa a render.
        </p>
      </MathDetails>

      {rows.length > 1 ? (
        <details className="group mt-3 rounded-md border border-line bg-surface-2/40 px-3 py-2">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold text-text-muted transition-colors duration-base hover:text-text">
            Ver evolução {rows.length === Math.round(t) ? "completa" : `nos primeiros ${rows.length} períodos`}
            <svg
              aria-hidden="true"
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              className="transition-transform duration-base ease-standard group-open:rotate-180"
            >
              <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <caption className="sr-only">Evolução do montante período a período</caption>
              <thead>
                <tr className="text-text-muted">
                  <th scope="col" className="py-1.5 pr-3 font-medium">
                    Período
                  </th>
                  <th scope="col" className="py-1.5 pr-3 text-right font-medium">
                    Juros
                  </th>
                  <th scope="col" className="py-1.5 text-right font-medium">
                    Montante
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {rows.map((row) => (
                  <tr key={row.period}>
                    <th scope="row" className="py-1.5 pr-3 font-normal text-text-soft">
                      {row.period}
                    </th>
                    <td className="py-1.5 pr-3 text-right tabular-nums text-text-muted">
                      {formatCurrency(row.interest)}
                    </td>
                    <td className="py-1.5 text-right tabular-nums text-text">
                      {formatCurrency(row.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ) : null}
    </div>
  );
}
