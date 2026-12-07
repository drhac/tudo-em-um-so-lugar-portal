"use client";

import { useState } from "react";

import {
  formatCurrency,
  formatNumber,
  isPositive,
  parseNumber,
  priceLoan,
  sacLoan,
  type Installment,
} from "@/lib/finance";
import { NumberField, Segmented } from "./fields";
import { MathDetails, ResultPanel, ResultRows } from "./result";

type Mode = "price" | "sac";

const modes: { value: Mode; label: string }[] = [
  { value: "price", label: "Price (fixa)" },
  { value: "sac", label: "SAC (decrescente)" },
];

function visibleRows(schedule: Installment[], showAll: boolean): Installment[] {
  if (showAll || schedule.length <= 9) return schedule;
  return [...schedule.slice(0, 6), ...schedule.slice(-2)];
}

export function LoanCalculator() {
  const [mode, setMode] = useState<Mode>("price");
  const [amount, setAmount] = useState("30.000,00");
  const [rate, setRate] = useState("1,2");
  const [months, setMonths] = useState("24");
  const [showAll, setShowAll] = useState(false);

  const pv = parseNumber(amount);
  const i = parseNumber(rate) / 100;
  const n = Math.round(parseNumber(months));

  const valid = isPositive(pv, n) && Number.isFinite(i) && i >= 0;
  const result = valid ? (mode === "price" ? priceLoan(pv, i, n) : sacLoan(pv, i, n)) : null;
  const rows = result ? visibleRows(result.schedule, showAll) : [];
  const hiddenCount = result ? result.schedule.length - rows.length : 0;

  return (
    <div>
      <Segmented label="Sistema de amortização" value={mode} onChange={setMode} options={modes} />

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <NumberField
          id="fin-valor"
          label="Valor financiado"
          value={amount}
          onChange={setAmount}
          prefix="R$"
        />
        <NumberField
          id="fin-taxa"
          label="Taxa ao mês"
          value={rate}
          onChange={setRate}
          suffix="%"
        />
        <NumberField
          id="fin-meses"
          label="Prazo (meses)"
          value={months}
          onChange={setMonths}
          inputMode="numeric"
        />
      </div>

      {valid && result ? (
        <>
          <div className="mt-5">
            <ResultPanel
              label={mode === "price" ? "Parcela fixa" : "Primeira parcela"}
              value={formatCurrency(result.paymentFirst)}
              caption={
                mode === "price"
                  ? `A mesma parcela por ${formatNumber(n)} meses.`
                  : `Cai até ${formatCurrency(result.paymentLast)} na última parcela.`
              }
            >
              <ResultRows
                rows={[
                  { label: "Total pago", value: formatCurrency(result.totalPaid) },
                  {
                    label: "Total de juros",
                    value: formatCurrency(result.totalInterest),
                    strong: true,
                  },
                  {
                    label: "Juros sobre o valor financiado",
                    value: `${formatNumber((result.totalInterest / pv) * 100, 2)}%`,
                  },
                  {
                    label: mode === "price" ? "Última parcela" : "Última parcela (menor)",
                    value: formatCurrency(result.paymentLast),
                  },
                ]}
              />
            </ResultPanel>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <caption className="pb-2 text-left text-xs text-text-muted">
                Tabela do financiamento
                {hiddenCount > 0 ? ` — ${hiddenCount} parcelas intermediárias ocultas` : ""}
              </caption>
              <thead>
                <tr className="text-text-muted">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    #
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Parcela
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Juros
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">
                    Amortização
                  </th>
                  <th scope="col" className="py-2 text-right font-medium">
                    Saldo
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {rows.map((row) => (
                  <tr key={row.number}>
                    <th scope="row" className="py-1.5 pr-3 font-normal tabular-nums text-text-soft">
                      {row.number}
                    </th>
                    <td className="py-1.5 pr-3 text-right tabular-nums text-text">
                      {formatCurrency(row.payment)}
                    </td>
                    <td className="py-1.5 pr-3 text-right tabular-nums text-text-muted">
                      {formatCurrency(row.interest)}
                    </td>
                    <td className="py-1.5 pr-3 text-right tabular-nums text-text-muted">
                      {formatCurrency(row.amortization)}
                    </td>
                    <td className="py-1.5 text-right tabular-nums text-text-soft">
                      {formatCurrency(row.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {result.schedule.length > 9 ? (
            <button
              type="button"
              onClick={() => setShowAll((previous) => !previous)}
              aria-expanded={showAll}
              className="mt-3 inline-flex h-9 items-center rounded-md border border-line-ui px-3 text-xs font-semibold text-text-soft transition-[background-color,color] duration-base hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
            >
              {showAll ? "Mostrar menos" : `Ver todas as ${result.schedule.length} parcelas`}
            </button>
          ) : null}

          <MathDetails>
            {mode === "price" ? (
              <>
                <p>Price: juros sobre o saldo devedor, com parcela constante.</p>
                <code className="block rounded-sm bg-bg-deep px-2 py-1.5 font-mono text-[0.72rem] text-text-soft">
                  PMT = PV × i / [1 − (1 + i)^−n]
                </code>
              </>
            ) : (
              <>
                <p>SAC: a amortização é constante e os juros caem junto com o saldo devedor.</p>
                <code className="block rounded-sm bg-bg-deep px-2 py-1.5 font-mono text-[0.72rem] text-text-soft">
                  Amortização = PV / n · Parcela = Amortização + Saldo × i
                </code>
              </>
            )}
            <p>
              O SAC quase sempre custa menos juros no total, mas exige parcelas iniciais maiores. A
              escolha depende do caixa, não só do total.
            </p>
            <p>Simulação didática: não inclui seguros, tarifas ou correção monetária.</p>
          </MathDetails>
        </>
      ) : (
        <p className="mt-5 text-sm text-text-muted">
          Informe valor financiado, taxa mensal e prazo em meses para montar a tabela.
        </p>
      )}
    </div>
  );
}
