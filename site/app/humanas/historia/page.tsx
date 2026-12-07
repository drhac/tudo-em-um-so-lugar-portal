import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { absoluteUrl } from "@/lib/site";
import { Badge } from "@/components/ui/badge";
import { historyGroups, totalHistoryTopics } from "@/lib/historia";
import { HistoryBrowser } from "@/components/topics/history-browser";
import { HistoryTimelineVisual } from "@/components/topics/history-timeline-visual";

const description =
  "Todos os tópicos de História do ensino médio, organizados por período e por ano. Escolha um tema para estudar: da Antiguidade ao Brasil República e ao mundo contemporâneo.";

export const metadata: Metadata = {
  title: "História — tópicos do ensino médio",
  description,
  keywords: [
    "história ensino médio",
    "tópicos de história",
    "história do brasil",
    "história geral",
    "revolução francesa",
    "era vargas",
    "guerra fria",
  ],
  alternates: { canonical: "/humanas/historia/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Tudo em um só lugar",
    title: "História — tópicos do ensino médio",
    description,
    url: absoluteUrl("/humanas/historia/"),
    images: [
      {
        url: "/og/home.png",
        width: 1200,
        height: 630,
        alt: "Tópicos de História do ensino médio organizados por período",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "História — tópicos do ensino médio",
    description,
    images: ["/og/home.png"],
  },
};

export default function HistoriaPage() {
  return (
    <div data-area="humanas">
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="bg-grid-subtle absolute inset-0 opacity-60" />
          <div
            className="absolute -left-20 -top-24 h-64 w-64 rounded-full opacity-25 blur-[90px]"
            style={{ backgroundColor: "var(--accent)" }}
          />
        </div>
        <div className="container-page pb-10 pt-8 md:pt-12">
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
                  href="/humanas/"
                  className="rounded-xs transition-colors duration-base hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                >
                  Humanas
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text-soft">
                História
              </li>
            </ol>
          </nav>

          <header className="mt-6 max-w-[48rem]">
            <Badge>Humanas</Badge>
            <h1 className="mt-4 font-display text-display text-text">História</h1>
            <p className="mt-4 text-lead text-text-soft">
              Todos os tópicos de História do ensino médio, organizados por período histórico.
              Da Antiguidade Oriental ao Brasil contemporâneo, com análise de processos, fontes e conexões de prova.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2 text-xs text-text-muted">
              <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                {totalHistoryTopics} tópicos
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                {historyGroups.length} blocos
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                1º ao 3º ano
              </li>
            </ul>
          </header>
        </div>
      </div>

      <div className="container-page pt-2">
        <HistoryTimelineVisual />
      </div>

      <HistoryBrowser />

      <div className="container-page py-10">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line-ui px-4 text-sm text-text transition-[background-color,transform] duration-base ease-standard hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98]"
          >
            <ArrowLeft aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
            Voltar ao painel
          </Link>
          <Link
            href="/humanas/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-text px-5 text-sm font-semibold text-inverse shadow-hair transition-[background-color,transform] duration-base ease-standard hover:bg-text/90 focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.98] active:shadow-press"
          >
            Ver outras matérias de Humanas
            <ArrowUpRight aria-hidden="true" focusable="false" size={18} strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </div>
  );
}
