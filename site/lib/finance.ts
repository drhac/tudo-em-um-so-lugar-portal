/**
 * Camada pura de cálculo financeiro.
 * Sem React, sem DOM: tudo aqui é testável e determinístico.
 * Todos os valores monetários estão em reais; taxas entram como fração decimal
 * (2% → 0.02), nunca como "2".
 */

export type PeriodUnit = "dia" | "mes" | "ano";

/** Convenção comercial: mês = 30 dias, ano = 360 dias. Usada só na equivalência de taxas. */
const PERIOD_DAYS: Record<PeriodUnit, number> = { dia: 1, mes: 30, ano: 360 };

export const periodLabels: Record<PeriodUnit, string> = {
  dia: "ao dia",
  mes: "ao mês",
  ano: "ao ano",
};

export const periodOptions: { value: PeriodUnit; label: string; short: string }[] = [
  { value: "dia", label: "Juros ao dia", short: "dia" },
  { value: "mes", label: "Juros ao mês", short: "mês" },
  { value: "ano", label: "Juros ao ano", short: "ano" },
];

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compact = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});

const percent = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 4,
});

export function formatCurrency(value: number): string {
  return Number.isFinite(value) ? currency.format(value) : "—";
}

export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value);
}

/** Recebe uma fração (0.02) e devolve "2%". */
export function formatPercent(fraction: number, digits = 4): string {
  if (!Number.isFinite(fraction)) return "—";
  const formatter =
    digits === 4
      ? percent
      : new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: digits });
  return `${formatter.format(fraction * 100)}%`;
}

/** Aceita "1.234,56", "1234.56", "R$ 1.000" e "2,5%". Devolve NaN se não der para ler. */
export function parseNumber(raw: string): number {
  const cleaned = raw.trim().replace(/r\$/gi, "").replace(/%/g, "").replace(/\s/g, "");
  if (!cleaned) return NaN;

  const negative = cleaned.startsWith("-");
  const body = cleaned.replace(/^[-+]/, "");
  const normalized = body.includes(",")
    ? body.replace(/\./g, "").replace(",", ".")
    : body;

  // Aspas toleram entradas como "1,2,3" virando NaN em vez de número silencioso.
  const value = Number(normalized);
  if (!Number.isFinite(value)) return NaN;
  return negative ? -value : value;
}

export function isPositive(...values: number[]): boolean {
  return values.every((value) => Number.isFinite(value) && value > 0);
}

/* ------------------------------------------------------------------ *
 * Juros simples
 * ------------------------------------------------------------------ */

export type SimpleInterest = {
  principal: number;
  interest: number;
  total: number;
  interestPerPeriod: number;
};

export function simpleInterest(principal: number, rate: number, periods: number): SimpleInterest {
  const interest = principal * rate * periods;
  return {
    principal,
    interest,
    total: principal + interest,
    interestPerPeriod: principal * rate,
  };
}

/* ------------------------------------------------------------------ *
 * Juros compostos
 * ------------------------------------------------------------------ */

export type CompoundInterest = {
  principal: number;
  total: number;
  interest: number;
  interestOnInterest: number;
  effectiveRate: number;
};

export function compoundInterest(principal: number, rate: number, periods: number): CompoundInterest {
  const total = principal * Math.pow(1 + rate, periods);
  const interest = total - principal;
  return {
    principal,
    total,
    interest,
    interestOnInterest: interest - principal * rate * periods,
    effectiveRate: total / principal - 1,
  };
}

/** Série do montante período a período, para gráficos e tabelas. */
export function growthSeries(
  principal: number,
  rate: number,
  periods: number,
  mode: "simple" | "compound",
  points = 48,
): { period: number; value: number }[] {
  const steps = Math.min(Math.max(Math.round(periods), 1), points);
  const series: { period: number; value: number }[] = [];

  for (let step = 0; step <= steps; step += 1) {
    const period = (periods / steps) * step;
    const value =
      mode === "simple"
        ? principal * (1 + rate * period)
        : principal * Math.pow(1 + rate, period);
    series.push({ period, value });
  }

  return series;
}

/* ------------------------------------------------------------------ *
 * Porcentagem
 * ------------------------------------------------------------------ */

export function percentChange(initial: number, final: number): number {
  if (!Number.isFinite(initial) || initial === 0) return NaN;
  return (final - initial) / initial;
}

export function applyPercent(value: number, fraction: number): number {
  return value * (1 + fraction);
}

export function percentOf(total: number, fraction: number): number {
  return total * fraction;
}

/* ------------------------------------------------------------------ *
 * Taxas
 * ------------------------------------------------------------------ */

export function equivalentRate(rate: number, from: PeriodUnit, to: PeriodUnit): number {
  if (rate <= -1 || !Number.isFinite(rate)) return NaN;
  const exponent = PERIOD_DAYS[to] / PERIOD_DAYS[from];
  return Math.pow(1 + rate, exponent) - 1;
}

/** Taxa real de Fisher: (1 + nominal) / (1 + inflação) - 1. */
export function realRate(nominal: number, inflation: number): number {
  if (inflation <= -1) return NaN;
  return (1 + nominal) / (1 + inflation) - 1;
}

/** Converte a taxa de um período para os três períodos de referência. */
export function rateTable(rate: number, from: PeriodUnit): Record<PeriodUnit, number> {
  return {
    dia: equivalentRate(rate, from, "dia"),
    mes: equivalentRate(rate, from, "mes"),
    ano: equivalentRate(rate, from, "ano"),
  };
}

/* ------------------------------------------------------------------ *
 * Financiamento
 * ------------------------------------------------------------------ */

export type Installment = {
  number: number;
  payment: number;
  interest: number;
  amortization: number;
  balance: number;
};

export type LoanResult = {
  mode: "price" | "sac";
  paymentFirst: number;
  paymentLast: number;
  totalPaid: number;
  totalInterest: number;
  schedule: Installment[];
};

/** Tabela Price: parcelas fixas. */
export function priceLoan(amount: number, monthlyRate: number, months: number): LoanResult {
  const schedule: Installment[] = [];
  const payment =
    monthlyRate === 0
      ? amount / months
      : (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));

  let balance = amount;
  for (let index = 1; index <= months; index += 1) {
    const interest = balance * monthlyRate;
    const amortization = payment - interest;
    balance = Math.max(0, balance - amortization);
    schedule.push({ number: index, payment, interest, amortization, balance });
  }

  return {
    mode: "price",
    paymentFirst: payment,
    paymentLast: payment,
    totalPaid: payment * months,
    totalInterest: payment * months - amount,
    schedule,
  };
}

/** SAC: amortização constante, parcelas decrescentes. */
export function sacLoan(amount: number, monthlyRate: number, months: number): LoanResult {
  const schedule: Installment[] = [];
  const amortization = amount / months;
  let balance = amount;

  for (let index = 1; index <= months; index += 1) {
    const interest = balance * monthlyRate;
    const payment = amortization + interest;
    balance = Math.max(0, balance - amortization);
    schedule.push({ number: index, payment, interest, amortization, balance });
  }

  const totalPaid = schedule.reduce((sum, row) => sum + row.payment, 0);

  return {
    mode: "sac",
    paymentFirst: schedule[0]?.payment ?? 0,
    paymentLast: schedule[schedule.length - 1]?.payment ?? 0,
    totalPaid,
    totalInterest: totalPaid - amount,
    schedule,
  };
}

/* ------------------------------------------------------------------ *
 * Poupança e metas
 * ------------------------------------------------------------------ */

/** Valor futuro de um depósito inicial + aportes mensais no fim de cada mês. */
export function futureValue(
  initial: number,
  monthlyDeposit: number,
  monthlyRate: number,
  months: number,
): number {
  const growth = Math.pow(1 + monthlyRate, months);
  if (monthlyRate === 0) return initial + monthlyDeposit * months;
  return initial * growth + monthlyDeposit * ((growth - 1) / monthlyRate);
}

/** Quanto depositar por mês para chegar a `target`. Devolve 0 se o inicial já basta. */
export function monthlyDepositFor(
  target: number,
  initial: number,
  monthlyRate: number,
  months: number,
): number {
  const growth = Math.pow(1 + monthlyRate, months);
  if (monthlyRate === 0) return Math.max(0, (target - initial) / months);
  const needed = (target - initial * growth) * monthlyRate / (growth - 1);
  return needed > 0 ? needed : 0;
}

/** Total efetivamente colocado do próprio bolso. */
export function totalContributed(initial: number, monthlyDeposit: number, months: number): number {
  return initial + monthlyDeposit * months;
}

export { compact as compactNumber };
