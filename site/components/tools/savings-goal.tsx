"use client";

import { useState } from "react";

import {
  formatCurrency,
  formatNumber,
  futureValue,
  isPositive,
  monthlyDepositFor,
  parseNumber,
  totalContributed,
} from "@/lib/finance";
import { NumberField, Segmented } from "./fields";
import { Formula, MathDetails, ResultPanel, ResultRows } from "./result";

type Mode = "depositar" | "projetar";

const modes: { value: Mode; label: string }[] = [
  { value: "depositar", label: "Quanto guardar por mês" },
  { value: "projetar", label: "Quanto vou ter" },
];

export function SavingsGoalCalculator() {
  const [mode, setMode] = useState<Mode>("depositar");

  const [target, setTarget] = useState("20.000,00");
  const [initial, setInitial] = useState("2.000,00");
  const [deposit, setDeposit] = useState("500,00");
  const [rate, setRate] = useState("0,8");
  const [months, setMonths] = useState("36");

  const targetValue = parseNumber(target);
  const initialValue = parseNumber(initial);
  const depositValue = parseNumber(deposit);
  const monthlyRate = parseNumber(rate) / 100;
  const n = Math.round(parseNumber(months));

  const baseValid =
    Number.isFinite(initialValue) &&
    initialValue >= 0 &&
    Number.isFinite(monthlyRate) &&
    monthlyRate >= 0 &&
    n > 0;

  const needed = baseValid && isPositive(targetValue)
    ? monthlyDepositFor(targetValue, initialValue, monthlyRate, n)
    : NaN;

  const projected = baseValid && Number.isFinite(depositValue) && depositValue >= 0
    ? futureValue(initialValue, depositValue, monthlyRate, n)
    : NaN;

  const depositModeValid = baseValid && isPositive(targetValue) && Number.isFinite(needed);
  const projectModeValid = baseValid && Number.isFinite(projected);

  const contributed = Number.isFinite(needed)
    ? totalContributed(initialValue, needed, n)
    : 0;
  const contributedProjected = Number.isFinite(projected)
    ? totalContributed(initialValue, depositValue, n)
    : 0;

  return (
    <div>
      <Segmented label="Modo de cálculo" value={mode} onChange={setMode} options={modes} />

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {mode === "depositar" ? (
          <NumberField
            id="meta-objetivo"
            label="Objetivo"
            value={target}
            onChange={setTarget}
            prefix="R$"
          />
        ) : (
          <NumberField
            id="meta-aporte"
            label="Depósito por mês"
            value={deposit}
            onChange={setDeposit}
            prefix="R$"
          />
        )}
        <NumberField
          id="meta-inicial"
          label="Valor inicial"
          value={initial}
          onChange={setInitial}
          prefix="R$"
          hint="Pode ser zero."
        />
        <NumberField
          id="meta-taxa"
          label="Rendimento ao mês"
          value={rate}
          onChange={setRate}
          suffix="%"
          hint="Use 0 para simular sem rendimento."
        />
        <NumberField
          id="meta-prazo"
          label="Prazo (meses)"
          value={months}
          onChange={setMonths}
          inputMode="numeric"
        />
      </div>

      <div className="mt-5">
        {mode === "depositar" ? (
          <ResultPanel
            label="Depósito mensal necessário"
            value={depositModeValid ? formatCurrency(needed) : "—"}
            caption={
              depositModeValid
                ? needed === 0
                  ? "Seu valor inicial já alcança a meta no prazo."
                  : `Guardando esse valor por ${formatNumber(n)} meses (no fim de cada mês).`
                : "Preencha objetivo, prazo e taxas válidos."
            }
          >
            <ResultRows
              rows={[
                { label: "Total depositado do próprio bolso", value: depositModeValid ? formatCurrency(contributed) : "—" },
                {
                  label: "Rendimento no período",
                  value: depositModeValid ? formatCurrency(Math.max(0, targetValue - contributed)) : "—",
                  strong: true,
                },
                { label: "Meta", value: depositModeValid ? formatCurrency(targetValue) : "—" },
                {
                  label: "Aporte mensal",
                  value: depositModeValid ? formatCurrency(needed) : "—",
                  strong: true,
                },
              ]}
            />
          </ResultPanel>
        ) : (
          <ResultPanel
            label="Saldo no fim do prazo"
            value={projectModeValid ? formatCurrency(projected) : "—"}
            caption={
              projectModeValid
                ? `Você deposita ${formatCurrency(contributedProjected)} e o resto vem do rendimento.`
                : "Preencha os campos para projetar."
            }
          >
            <ResultRows
              rows={[
                { label: "Total depositado do próprio bolso", value: projectModeValid ? formatCurrency(contributedProjected) : "—" },
                {
                  label: "Rendimento no período",
                  value: projectModeValid ? formatCurrency(Math.max(0, projected - contributedProjected)) : "—",
                  strong: true,
                },
                {
                  label: "Depósitos mensais",
                  value: projectModeValid ? formatCurrency(depositValue * n) : "—",
                },
                {
                  label: "Saldo final",
                  value: projectModeValid ? formatCurrency(projected) : "—",
                  strong: true,
                },
              ]}
            />
          </ResultPanel>
        )}
      </div>

      <MathDetails>
        <p>Valor futuro com depósitos mensais no fim de cada mês (série postecipada).</p>
        <Formula>FV = PV × (1 + i)^n + PMT × [(1 + i)^n − 1] / i</Formula>
        <p>
          No modo &quot;quanto guardar&quot;, a fórmula é invertida para isolar o depósito mensal.
          Com rendimento 0, o resultado é simplesmente a diferença dividida pelo número de meses.
        </p>
      </MathDetails>
    </div>
  );
}
