import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BadgeCheck, MousePointerClick, Zap } from "lucide-react";

import { absoluteUrl } from "@/lib/site";
import { Badge } from "@/components/ui/badge";
import { financialTools } from "@/components/tools/catalog";
import { ToolNav } from "@/components/tools/tool-nav";
import { ToolCard } from "@/components/tools/tool-card";
import { SimpleInterestCalculator } from "@/components/tools/simple-interest";
import { CompoundInterestCalculator } from "@/components/tools/compound-interest";
import { ComparisonCalculator } from "@/components/tools/comparison";
import { PercentageCalculator } from "@/components/tools/percentage";
import { RateCalculator } from "@/components/tools/rates";
import { RealRateCalculator } from "@/components/tools/real-rate";
import { LoanCalculator } from "@/components/tools/loan";
import { SavingsGoalCalculator } from "@/components/tools/savings-goal";

const title = "Matemática Financeira — calculadoras de juros e finanças";
const description =
  "Calculadoras de juros simples e compostos, porcentagem, taxas equivalentes, juro real, financiamento Price e SAC e metas de poupança — com memória de cálculo e resultados instantâneos.";

export const metadata: Metadata = {
  title: "Matemática Financeira",
  description,
  keywords: [
    "matemática financeira",
    "calculadora de juros simples",
    "calculadora de juros compostos",
    "taxa equivalente",
    "juro real",
    "tabela price",
    "SAC financiamento",
    "meta de poupança",
  ],
  alternates: { canonical: "/exatas/matematica-financeira/" },
  openGraph: {
    type: "article",
    locale: "pt_BR",
    siteName: "Tudo em um só lugar",
    title,
    description,
    url: absoluteUrl("/exatas/matematica-financeira/"),
    images: [
      {
        url: "/og/home.png",
        width: 1200,
        height: 630,
        alt: "Ferramentas de matemática financeira: juros, taxas e financiamento",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/home.png"],
  },
};

const formulas = [
  {
    name: "Juros simples",
    formula: "J = C × i × t",
    note: "O juro incide sempre sobre o capital inicial.",
  },
  {
    name: "Juros compostos",
    formula: "M = C × (1 + i)ᵗ",
    note: "O juro de cada período passa a render no seguinte.",
  },
  {
    name: "Taxa equivalente",
    formula: "(1 + i₂) = (1 + i₁)^(n₂/n₁)",
    note: "Mesmo rendimento em períodos diferentes de tempo.",
  },
  {
    name: "Juro real",
    formula: "(1 + r) = (1 + i) / (1 + π)",
    note: "Desconta a inflação do rendimento nominal.",
  },
  {
    name: "Price",
    formula: "PMT = PV × i / [1 − (1 + i)⁻ⁿ]",
    note: "Parcela fixa e juros decrescentes.",
  },
  {
    name: "SAC",
    formula: "Parcela = (PV/n) + Saldo × i",
    note: "Amortização constante e parcelas decrescentes.",
  },
];

const steps = [
  {
    icon: Zap,
    title: "Resultado imediato",
    text: "Não há botão de calcular: cada campo atualiza o resultado na hora.",
  },
  {
    icon: MousePointerClick,
    title: "Abra a memória de cálculo",
    text: "As fórmulas ficam em um bloco recolhível, com os valores substituídos.",
  },
  {
    icon: BadgeCheck,
    title: "Use vírgula decimal",
    text: "Aceita “1.234,56” ou “1234.56”. Taxas em % e tempo na mesma unidade.",
  },
];

export default function MatematicaFinanceiraPage() {
  return (
    <div data-area="exatas">
      <div className="container-page pb-16 pt-8 md:pt-12">
        <nav aria-label="Você está aqui">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
            <li>
              <Link
                href="/"
                className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                Painel
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/exatas/"
                className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                Exatas
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-text-soft">
              Matemática Financeira
            </li>
          </ol>
        </nav>

        <header className="mt-6 max-w-[48rem]">
          <Badge>Exatas</Badge>
          <h1 className="mt-4 font-display text-display text-text">Matemática Financeira</h1>
          <p className="mt-4 text-lead text-text-soft">
            Oito ferramentas para resolver — e entender — as contas de juros, porcentagem, taxas e
            financiamento. Cada cálculo mostra a fórmula usada, para servir de estudo e não só de
            resposta.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2 text-xs text-text-muted">
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              {financialTools.length} ferramentas
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              Cálculo instantâneo
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              Sem cadastro
            </li>
          </ul>
        </header>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.title} className="rounded-lg border border-line bg-surface/60 p-4">
              <step.icon
                aria-hidden="true"
                focusable="false"
                size={18}
                strokeWidth={1.75}
                className="text-[var(--accent-text)]"
              />
              <p className="mt-2 text-sm font-semibold text-text">{step.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-text-muted">{step.text}</p>
            </div>
          ))}
        </div>
      </div>

      <ToolNav />

      <div className="container-page pb-16 pt-8">
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <ToolCard
            id="juros-simples"
            title="Juros simples"
            subtitle={financialTools[0].subtitle}
            icon={financialTools[0].icon}
          >
            <SimpleInterestCalculator />
          </ToolCard>

          <ToolCard
            id="juros-compostos"
            title="Juros compostos"
            subtitle={financialTools[1].subtitle}
            icon={financialTools[1].icon}
          >
            <CompoundInterestCalculator />
          </ToolCard>

          <ToolCard
            id="comparador"
            title="Simples x compostos"
            subtitle={financialTools[2].subtitle}
            icon={financialTools[2].icon}
            className="lg:col-span-2"
          >
            <ComparisonCalculator />
          </ToolCard>

          <ToolCard
            id="porcentagem"
            title="Porcentagem e variação"
            subtitle={financialTools[3].subtitle}
            icon={financialTools[3].icon}
          >
            <PercentageCalculator />
          </ToolCard>

          <ToolCard
            id="taxas"
            title="Taxas equivalentes"
            subtitle={financialTools[4].subtitle}
            icon={financialTools[4].icon}
          >
            <RateCalculator />
          </ToolCard>

          <ToolCard
            id="juro-real"
            title="Juro real e inflação"
            subtitle={financialTools[5].subtitle}
            icon={financialTools[5].icon}
          >
            <RealRateCalculator />
          </ToolCard>

          <ToolCard
            id="financiamento"
            title="Financiamento: Price e SAC"
            subtitle={financialTools[6].subtitle}
            icon={financialTools[6].icon}
            className="lg:col-span-2"
          >
            <LoanCalculator />
          </ToolCard>

          <ToolCard
            id="meta"
            title="Meta de poupança"
            subtitle={financialTools[7].subtitle}
            icon={financialTools[7].icon}
            className="lg:col-span-2"
          >
            <SavingsGoalCalculator />
          </ToolCard>
        </div>

        <section aria-labelledby="formulas-titulo" className="mt-12">
          <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
            <div>
              <h2 id="formulas-titulo" className="text-h2 text-text">
                Fórmulas usadas
              </h2>
              <p className="mt-1 text-sm text-text-soft">
                A mesma matemática que está por trás de cada ferramenta.
              </p>
            </div>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {formulas.map((item) => (
              <li key={item.name} className="rounded-lg border border-line bg-surface p-4">
                <p className="text-sm font-semibold text-text">{item.name}</p>
                <p className="mt-2 rounded-sm bg-bg-deep px-2 py-1.5 font-mono text-xs text-[var(--accent-text)]">
                  {item.formula}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-text-muted">{item.note}</p>
              </li>
            ))}
          </ul>
        </section>

        <aside className="mt-10 rounded-xl border border-line bg-surface/60 p-5 text-sm text-text-soft">
          <p className="font-semibold text-text">Sobre os resultados</p>
          <p className="mt-1.5 text-text-muted">
            As calculadoras usam convenções didáticas: mês de 30 dias, ano de 360 dias na
            equivalência de taxas e depósitos no fim de cada mês. Financiamentos reais incluem
            seguros, tarifas e impostos, que não entram aqui.
          </p>
        </aside>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line-ui px-4 text-sm text-text transition-[background-color,transform] duration-base ease-standard hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
          >
            <ArrowLeft aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
            Voltar ao painel
          </Link>
          <Link
            href="/exatas/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-text px-5 text-sm font-semibold text-inverse shadow-hair transition-[background-color,transform] duration-base ease-standard hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98] active:shadow-press"
          >
            Ver outras matérias de Exatas
            <ArrowUpRight aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}
