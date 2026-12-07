import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Layers,
  ShieldCheck,
} from "lucide-react";

import logsData from "@/lib/auto-enrich-logs.json";

export const metadata: Metadata = {
  title: "Controle de Logs — Automação 24h",
  description:
    "Histórico transparente de atualizações automáticas de curiosidades, atualidades e conexões de vestibular no painel Tudo em um só lugar.",
  alternates: { canonical: "/controle-de-logs/" },
  robots: { index: false, follow: true },
};

type LogEntry = {
  id: string;
  subject: string;
  areaId: "humanas" | "exatas" | "naturezas" | "outros";
  slug: string;
  href: string;
  beforeChars: number;
  addedChars: number;
  h2Count: number;
  model: string;
  enrichedAt: string;
  phase?: number;
  chaptersAdded?: number;
  chapterTitles?: string[];
};

const AREA_DOT: Record<LogEntry["areaId"], string> = {
  humanas: "bg-humanas",
  exatas: "bg-exatas",
  naturezas: "bg-naturezas",
  outros: "bg-outros",
};

const SUBJECT_ORDER = [
  "Biologia",
  "Geografia",
  "História",
  "Sociologia",
  "Química",
  "Física",
  "Filosofia",
  "Artes",
  "Matemática",
  "Geometria",
  "Estatística",
  "Português",
  "Literatura",
  "Redação",
  "Educação Física",
];

function formatPtBrDate(iso: string | null): string {
  if (!iso) return "Aguardando próxima execução";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function ControleDeLogsPage() {
  const entries = (logsData.entries as LogEntry[]).slice().reverse();
  const phase1Entries = entries.filter((item) => (item.phase ?? 1) === 1);
  const phase2Entries = entries.filter((item) => item.phase === 2);
  const totalPhase1 = phase1Entries.length;
  const totalPhase2 = new Set(phase2Entries.map((item) => item.href)).size;
  const totalEncyclopediaChapters = phase2Entries.reduce(
    (sum, item) => sum + (item.chaptersAdded || item.chapterTitles?.length || 1),
    0,
  );
  const totalTarget = logsData.totalQueueTarget || 243;
  const pct = totalTarget > 0 ? Math.min(100, Math.round((totalPhase1 / totalTarget) * 100)) : 0;
  const pctPhase2 =
    totalTarget > 0 ? Math.min(100, Math.round((totalPhase2 / totalTarget) * 100)) : 0;
  const totalAddedChars = entries.reduce((sum, item) => sum + (item.addedChars || 0), 0);

  const countBySubject = new Map<string, number>();
  for (const item of entries) {
    countBySubject.set(item.subject, (countBySubject.get(item.subject) ?? 0) + 1);
  }

  return (
    <div className="relative isolate overflow-x-clip">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 overflow-hidden">
        <div className="bg-grid-subtle absolute inset-0 opacity-70" />
        <div className="mx-auto h-64 w-[38rem] -translate-y-24 rounded-full bg-naturezas/20 blur-[100px]" />
      </div>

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
            <li aria-current="page" className="text-text-soft">
              Controle de Logs
            </li>
          </ol>
        </nav>

        <header className="mt-6 max-w-[52rem]">
          <div className="inline-flex items-center gap-2 rounded-full border border-naturezas/40 bg-naturezas/10 px-3 py-1 text-xs font-semibold text-[#A7F3D0]">
            <Activity size={13} aria-hidden="true" className="text-naturezas" />
            Automação 24h ativa · {logsData.schedule}
          </div>

          <h1 className="mt-4 font-display text-display text-text">Controle de Logs</h1>
          <p className="mt-3 text-lead text-text-soft">
            Registro completo de todas as aulas aprofundadas automaticamente pela IA com curiosidades,
            atualidades do Brasil/Paraná e questões de vestibular — sempre validadas por build antes de publicar.
          </p>
        </header>

        {/* Cards de Telemetria Geral */}
        <section aria-label="Resumo da automação" className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Aulas atualizadas</span>
              <CheckCircle2 size={15} aria-hidden="true" className="text-naturezas" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
              {totalPhase1}{" "}
              <span className="text-sm font-normal text-text-muted">/ {totalTarget}</span>
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full bg-naturezas transition-all"
                style={{ width: `${Math.max(totalPhase1 > 0 ? 4 : 0, pct)}%` }}
              />
            </div>
            {totalPhase2 > 0 ? (
              <div className="mt-2.5 border-t border-line/70 pt-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold tabular-nums text-[#bae6fd]">
                    {totalPhase2} / {totalTarget} enciclopédia
                  </span>
                  <span className="tabular-nums text-text-muted">{pctPhase2}%</span>
                </div>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-surface-3">
                  <div
                    className="h-full rounded-full bg-exatas transition-all"
                    style={{ width: `${Math.max(4, pctPhase2)}%` }}
                  />
                </div>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Volume adicionado</span>
              <FileText size={15} aria-hidden="true" className="text-exatas" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-text">
              +{totalAddedChars.toLocaleString("pt-BR")}
            </p>
            <p className="mt-1 text-xs text-text-muted">caracteres validados pelo LessonReader</p>
            {totalPhase2 > 0 ? (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-exatas/35 bg-exatas/10 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[#bae6fd]">
                <BookOpen size={11} aria-hidden="true" className="text-exatas" />
                +{totalEncyclopediaChapters.toLocaleString("pt-BR")}{" "}
                {totalEncyclopediaChapters === 1
                  ? "capítulo enciclopédico"
                  : "capítulos enciclopédicos"}
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Última execução</span>
              <Clock size={15} aria-hidden="true" className="text-outros" />
            </div>
            <p className="mt-2 text-base font-semibold tabular-nums text-text">
              {formatPtBrDate(logsData.lastRunAt)}
            </p>
            <p className="mt-1 text-xs text-text-muted">Horário de Brasília (BRT)</p>
          </div>

          <div className="rounded-xl border border-line-strong bg-surface p-4 shadow-card">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>Trava de segurança</span>
              <ShieldCheck size={15} aria-hidden="true" className="text-humanas" />
            </div>
            <p className="mt-2 text-base font-semibold text-text">Design 100% protegido</p>
            <p className="mt-1 text-xs text-text-muted">Build completo obrigatório antes do deploy</p>
          </div>
        </section>

        {/* Ordem da fila por matéria */}
        <section aria-labelledby="fila-materias-titulo" className="mt-8 rounded-2xl border border-line bg-surface/85 p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers size={16} aria-hidden="true" className="text-focus" />
              <h2 id="fila-materias-titulo" className="text-sm font-semibold text-text">
                Ordem sequencial das matérias (1 por vez)
              </h2>
            </div>
            <span className="text-xs text-text-muted">
              Fora da fila: {logsData.excludedSubjects.join(" · ")}
            </span>
          </div>

          <ol className="mt-4 flex flex-wrap gap-2">
            {SUBJECT_ORDER.map((subject, idx) => {
              const doneCount = countBySubject.get(subject) ?? 0;
              return (
                <li
                  key={subject}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs tabular-nums ${
                    doneCount > 0
                      ? "border-naturezas/45 bg-naturezas/10 text-[#A7F3D0]"
                      : "border-line bg-surface-2 text-text-soft"
                  }`}
                >
                  <span className="font-mono text-[10px] text-text-muted">#{idx + 1}</span>
                  <span>{subject}</span>
                  {doneCount > 0 ? (
                    <span className="rounded-full bg-naturezas/20 px-1.5 py-0.5 text-[10px] font-semibold">
                      +{doneCount}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Histórico cronológico de execuções */}
        <section aria-labelledby="historico-titulo" className="mt-8">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <Bot size={18} aria-hidden="true" className="text-focus" />
              <h2 id="historico-titulo" className="font-display text-h2 text-text">
                Histórico de atualizações
              </h2>
            </div>
            <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs tabular-nums text-text-muted">
              {entries.length} {entries.length === 1 ? "registro" : "registros"}
            </span>
          </div>

          {entries.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-line bg-surface p-8 text-center shadow-card">
              <Bot size={26} aria-hidden="true" className="mx-auto text-text-muted" />
              <p className="mt-3 text-base font-semibold text-text">
                Aguardando a próxima atualização automática
              </p>
              <p className="mt-1 text-sm text-text-muted">
                Assim que o próximo ciclo de 2 horas finalizar o enriquecimento e o build, o registro
                aparecerá listado aqui automaticamente com link direto para a aula.
              </p>
            </div>
          ) : (
            <ol className="mt-5 space-y-3">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-line-strong bg-surface p-4 shadow-card transition-colors hover:border-line-ui hover:bg-surface-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${AREA_DOT[entry.areaId] ?? "bg-focus"}`}
                        />
                        <span className="font-semibold text-text">{entry.subject}</span>
                        <span className="rounded-full border border-naturezas/40 bg-naturezas/10 px-2 py-0.5 text-[11px] font-medium text-[#A7F3D0]">
                          Publicado ✓
                        </span>
                        {entry.phase === 2 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-exatas/40 bg-exatas/10 px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#bae6fd]">
                            <BookOpen size={11} aria-hidden="true" className="text-exatas" />
                            Enciclopédia · +{entry.chaptersAdded || 1} págs
                          </span>
                        ) : null}
                        <span className="font-mono text-[11px] text-text-muted">
                          {formatPtBrDate(entry.enrichedAt)}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <Link
                          href={entry.href}
                          className="inline-flex items-center gap-1.5 text-base font-semibold text-text hover:text-focus focus-visible:outline-none focus-visible:shadow-focus"
                        >
                          <span>{entry.slug}</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                      </div>

                      {entry.phase === 2 && entry.chapterTitles && entry.chapterTitles.length > 0 ? (
                        <ul
                          aria-label="Capítulos enciclopédicos adicionados"
                          className="mt-2 flex flex-wrap gap-1.5"
                        >
                          {entry.chapterTitles.map((title, idx) => (
                            <li
                              key={`${entry.id}-chapter-${idx}`}
                              className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-[11px] text-text-soft"
                            >
                              {title}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-text-muted">
                        <span className="tabular-nums text-text-soft">
                          +{entry.addedChars.toLocaleString("pt-BR")} caracteres ({entry.h2Count} seções)
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                          <Cpu size={12} aria-hidden="true" />
                          {entry.model}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={entry.href}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line-ui bg-surface-2 px-3.5 text-xs font-semibold text-text transition-colors hover:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus"
                    >
                      Ver aula
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <div className="mt-10 border-t border-line pt-8">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-md border border-line-ui bg-surface px-4 text-sm font-medium text-text transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:shadow-focus"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Voltar ao painel de estudos
          </Link>
        </div>
      </div>
    </div>
  );
}
