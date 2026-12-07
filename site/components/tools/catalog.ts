import {
  ArrowLeftRight,
  Calculator,
  ChartColumn,
  Landmark,
  Percent,
  PiggyBank,
  Scale,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type ToolMeta = {
  id: string;
  title: string;
  navLabel: string;
  subtitle: string;
  icon: LucideIcon;
};

/** Fonte única das ferramentas da página de Matemática Financeira. */
export const financialTools: ToolMeta[] = [
  {
    id: "juros-simples",
    title: "Juros simples",
    navLabel: "Juros simples",
    subtitle: "O juro incide sempre sobre o capital inicial.",
    icon: Calculator,
  },
  {
    id: "juros-compostos",
    title: "Juros compostos",
    navLabel: "Juros compostos",
    subtitle: "Juro sobre juro: o montante cresce a cada período.",
    icon: TrendingUp,
  },
  {
    id: "comparador",
    title: "Simples x compostos",
    navLabel: "Comparador",
    subtitle: "Veja no gráfico onde a diferença começa a pesar.",
    icon: ChartColumn,
  },
  {
    id: "porcentagem",
    title: "Porcentagem e variação",
    navLabel: "Porcentagem",
    subtitle: "Aumento, desconto, parte de um total e variação entre valores.",
    icon: Percent,
  },
  {
    id: "taxas",
    title: "Taxas equivalentes",
    navLabel: "Taxas",
    subtitle: "Converta a mesma taxa entre dia, mês e ano.",
    icon: ArrowLeftRight,
  },
  {
    id: "juro-real",
    title: "Juro real e inflação",
    navLabel: "Juro real",
    subtitle: "Quanto realmente rende depois que os preços sobem.",
    icon: Scale,
  },
  {
    id: "financiamento",
    title: "Financiamento: Price e SAC",
    navLabel: "Financiamento",
    subtitle: "Parcela fixa ou decrescente, com a tabela do que você paga.",
    icon: Landmark,
  },
  {
    id: "meta",
    title: "Meta de poupança",
    navLabel: "Meta",
    subtitle: "Quanto guardar por mês — ou quanto terá no fim.",
    icon: PiggyBank,
  },
];
