"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Filter,
  Globe2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Leaf,
  Loader2,
  Newspaper,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  X,
} from "lucide-react";

import {
  OFFICIAL_AGENCIES_LIST,
  REPERTORY_AXES,
  REPERTORY_AXIS_MAP,
  type CuratedNewsItem,
  type PublicNewsPayload,
  type RepertoryAxisId,
} from "@/lib/news-types";
import { openOmegaTutor } from "@/lib/omega-tutor-store";

type PeriodFilter = "todas" | "hoje" | "7d" | "30d";
const PAGE_SIZE = 24;

const AXIS_ICONS: Record<RepertoryAxisId, typeof GraduationCap> = {
  educacao: GraduationCap,
  ambiental: Leaf,
  geografico: Globe2,
  social: Users,
  historico: Landmark,
  saude: HeartPulse,
};

function formatBrtDateTime(iso: string | null | undefined): string {
  if (!iso) return "Aguardando 1ª checagem";
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "Recente";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function formatDateHeading(yyyyMmDd: string): string {
  const m = yyyyMmDd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return yyyyMmDd;
  const d = new Date(`${yyyyMmDd}T12:00:00-03:00`);
  if (!Number.isFinite(d.getTime())) return yyyyMmDd;

  const nowBrt = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  const yesterdayBrt = new Date(Date.now() - 27 * 3600 * 1000).toISOString().slice(0, 10);

  const longFmt = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
  const cap = longFmt.charAt(0).toUpperCase() + longFmt.slice(1);

  if (yyyyMmDd === nowBrt) return `Hoje · ${cap}`;
  if (yyyyMmDd === yesterdayBrt) return `Ontem · ${cap}`;
  return cap;
}

function formatShortDate(yyyyMmDd: string): string {
  const m = yyyyMmDd.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return yyyyMmDd;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

function formatTimeBrt(iso: string): string {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function AtualidadesView(): ReactNode {
  const [payload, setPayload] = useState<PublicNewsPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active filters
  const [activeAxis, setActiveAxis] = useState<"todos" | RepertoryAxisId>("todos");
  const [activeTopic, setActiveTopic] = useState<string>("");
  const [activePeriod, setActivePeriod] = useState<PeriodFilter>("todas");
  const [activeDate, setActiveDate] = useState<string>("");
  const [activeSource, setActiveSource] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeAxis, activeTopic, activePeriod, activeDate, activeSource, searchQuery]);

  const loadNews = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/public/news?limit=3500", {
        cache: isManualRefresh ? "no-store" : "default",
      });
      if (!res.ok) {
        throw new Error("Não foi possível carregar as notícias oficiais agora.");
      }
      const data = (await res.json()) as PublicNewsPayload;
      setPayload(data);
    } catch {
      // Fallback for offline/static preview environments
      try {
        const fb = await fetch("/data/atualidades-feed.json", { cache: "no-store" });
        if (fb.ok) {
          const raw = (await fb.json()) as { items?: CuratedNewsItem[]; syncRuns?: PublicNewsPayload["syncRuns"] };
          const items = Array.isArray(raw.items) ? raw.items : [];
          const axisCounts: Record<RepertoryAxisId, number> = {
            educacao: 0,
            ambiental: 0,
            geografico: 0,
            social: 0,
            historico: 0,
            saude: 0,
          };
          const topicMap = new Map<string, number>();
          const srcMap = new Map<string, number>();
          const dates = new Set<string>();
          for (const it of items) {
            if (axisCounts[it.axis] !== undefined) axisCounts[it.axis] += 1;
            for (const s of it.secondaryAxes || []) {
              if (axisCounts[s] !== undefined && s !== it.axis) axisCounts[s] += 1;
            }
            for (const t of it.topics || []) topicMap.set(t, (topicMap.get(t) || 0) + 1);
            if (it.sourceName) srcMap.set(it.sourceName, (srcMap.get(it.sourceName) || 0) + 1);
            if (it.publishedDate) dates.add(it.publishedDate);
          }
          setPayload({
            items,
            total: items.length,
            totalCatalog: items.length,
            axisCounts,
            topTopics: Array.from(topicMap.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 24)
              .map(([topic, count]) => ({ topic, count })),
            sources: Array.from(srcMap.entries())
              .sort((a, b) => b[1] - a[1])
              .map(([name, count]) => ({ name, count })),
            availableDates: Array.from(dates).sort((a, b) => b.localeCompare(a)),
            lastSync: raw.syncRuns?.[0] || null,
            syncRuns: raw.syncRuns || [],
            intervalMinutes: 30,
            storageSource: "static_fallback",
          });
        } else {
          setErrorMsg("Serviço de notícias temporariamente indisponível.");
        }
      } catch {
        setErrorMsg("Serviço de notícias temporariamente indisponível.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadNews(false);
  }, [loadNews]);

  const filteredItems = useMemo(() => {
    const all = payload?.items || [];
    const norm = (s: string) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

    const q = norm(searchQuery);
    const tFilter = norm(activeTopic);
    const sFilter = norm(activeSource);
    const now = Date.now();
    const todayBrt = new Date(now - 3 * 3600 * 1000).toISOString().slice(0, 10);
    const cutoff7d = now - 7 * 24 * 60 * 60 * 1000;
    const cutoff30d = now - 30 * 24 * 60 * 60 * 1000;

    return all.filter((item) => {
      if (activeAxis !== "todos") {
        if (item.axis !== activeAxis && !(item.secondaryAxes || []).includes(activeAxis)) {
          return false;
        }
      }
      if (tFilter) {
        const hit = (item.topics || []).some((t) => norm(t) === tFilter);
        if (!hit) return false;
      }
      if (sFilter && norm(item.sourceName) !== sFilter) {
        return false;
      }
      if (activeDate) {
        if (item.publishedDate !== activeDate) return false;
      } else if (activePeriod === "hoje") {
        if (item.publishedDate !== todayBrt) return false;
      } else if (activePeriod === "7d") {
        const ts = Date.parse(item.publishedAt);
        if (Number.isFinite(ts) && ts < cutoff7d) return false;
      } else if (activePeriod === "30d") {
        const ts = Date.parse(item.publishedAt);
        if (Number.isFinite(ts) && ts < cutoff30d) return false;
      }
      if (q) {
        const hay = norm(
          [
            item.title,
            item.summary,
            item.repertoryTip,
            item.sourceName,
            ...(item.topics || []),
            ...(item.subjects || []),
          ].join(" "),
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [payload, activeAxis, activeTopic, activeSource, activeDate, activePeriod, searchQuery]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );

  const groupedByDate = useMemo(() => {
    const map = new Map<string, CuratedNewsItem[]>();
    for (const item of visibleItems) {
      const key = item.publishedDate || "Recentes";
      const list = map.get(key);
      if (list) list.push(item);
      else map.set(key, [item]);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [visibleItems]);

  const hasActiveFilters =
    activeAxis !== "todos" ||
    Boolean(activeTopic) ||
    activePeriod !== "todas" ||
    Boolean(activeDate) ||
    Boolean(activeSource) ||
    Boolean(searchQuery.trim());

  const clearAllFilters = () => {
    setActiveAxis("todos");
    setActiveTopic("");
    setActivePeriod("todas");
    setActiveDate("");
    setActiveSource("");
    setSearchQuery("");
  };

  const handleStudyWithTutor = (item: CuratedNewsItem) => {
    const axisLabel = REPERTORY_AXIS_MAP[item.axis]?.label || item.axis;
    openOmegaTutor({
      tab: "chat",
      mode: "free",
      autoSend: true,
      prefill: `Quero usar esta notícia oficial como repertório de ENEM/vestibular:\n\n**${item.title}** (${item.sourceName}, ${formatShortDate(item.publishedDate)})\nEixo: ${axisLabel}\nResumo: ${item.summary}\n\nMe ajude a montar 2 argumentos fortes para redação e diga quais matérias/aulas do portal se conectam com este tema.`,
    });
  };

  return (
    <main className="container-page py-8 sm:py-10">
      {/* Breadcrumb + Back */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/80 px-3 py-1.5 text-xs font-medium text-text-soft transition-colors hover:border-line-ui hover:bg-surface-2 hover:text-text"
        >
          <ArrowLeft size={13} aria-hidden="true" />
          Voltar ao Painel
        </Link>

        <span className="inline-flex items-center gap-2 rounded-full border border-naturezas/40 bg-naturezas/10 px-3 py-1 text-[11px] font-semibold text-text">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-naturezas opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-naturezas" />
          </span>
          Fontes Oficiais Verificadas · Acervo Atualizado
        </span>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-line-strong bg-surface/90 p-6 shadow-card sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-naturezas/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-exatas/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-outros/40 bg-outros/12 px-3 py-1 text-[11px] font-semibold text-text">
              <ShieldCheck size={13} aria-hidden="true" className="text-outros" />
              Curadoria Anti-Fake News · Padrão ENEM &amp; Vestibulares
            </div>

            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              Atualidades &amp; Repertório Oficial
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-text-soft sm:text-[15px]">
              Notícias recentes selecionadas diretamente de agências públicas, universidades federais
              e estaduais (<strong>UFPR, UEL, UEM, USP, Unicamp</strong>), instituições científicas
              (<strong>FAPESP, Fiocruz, OPAS/OMS</strong>) e veículos de referência usados no{" "}
              <strong>ENEM e vestibulares</strong> — organizadas por{" "}
              <strong>eixos de repertório</strong>, <strong>tópicos</strong> e <strong>datas</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-2xl border border-line bg-deep/75 px-3.5 py-2.5 text-xs">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Última atualização
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs font-semibold text-text">
                <Clock size={12} aria-hidden="true" className="text-naturezas" />
                {formatBrtDateTime(payload?.lastSync?.checkedAt)}
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-deep/75 px-3.5 py-2.5 text-xs">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                Acervo verificado
              </p>
              <p className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-text">
                {payload?.totalCatalog ?? 0} notícias · {OFFICIAL_AGENCIES_LIST.length} instituições
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadNews(true)}
              disabled={refreshing}
              className="inline-flex h-11 items-center gap-2 rounded-2xl border border-line-strong bg-surface-2 px-4 text-xs font-semibold text-text transition-colors hover:border-outros/60 hover:bg-surface-3 disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                aria-hidden="true"
                className={refreshing ? "animate-spin text-outros" : "text-outros"}
              />
              Atualizar
            </button>
          </div>
        </div>
      </section>

      {/* Section 1: Repertory Axes Selector */}
      <section aria-label="Eixos de Repertório" className="mt-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-text">
            <BookOpen size={16} aria-hidden="true" className="text-outros" />
            Notícias por Conteúdo de Repertório
          </h2>
          {activeAxis !== "todos" ? (
            <button
              type="button"
              onClick={() => setActiveAxis("todos")}
              className="text-xs font-medium text-text-muted transition-colors hover:text-text"
            >
              Mostrar todos os eixos
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-7">
          <button
            type="button"
            aria-pressed={activeAxis === "todos"}
            onClick={() => setActiveAxis("todos")}
            className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition-all ${
              activeAxis === "todos"
                ? "border-outros/70 bg-outros/14 text-text shadow-card"
                : "border-line-strong bg-surface/80 text-text-soft hover:border-line-ui hover:bg-surface-2"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <Newspaper size={15} aria-hidden="true" className="text-outros" />
              <span className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-text">
                {payload?.totalCatalog ?? 0}
              </span>
            </div>
            <div className="mt-2.5">
              <p className="text-xs font-semibold text-text">Todos os Eixos</p>
              <p className="mt-0.5 text-[10.5px] text-text-muted">Visão completa</p>
            </div>
          </button>

          {REPERTORY_AXES.map((axis) => {
            const Icon = AXIS_ICONS[axis.id];
            const count = payload?.axisCounts?.[axis.id] ?? 0;
            const active = activeAxis === axis.id;
            return (
              <button
                key={axis.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveAxis(active ? "todos" : axis.id)}
                className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition-all ${
                  active
                    ? axis.activeTabClass
                    : "border-line-strong bg-surface/80 text-text-soft hover:border-line-ui hover:bg-surface-2"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Icon
                    size={15}
                    aria-hidden="true"
                    style={{ color: axis.accentHex }}
                  />
                  <span className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums text-text">
                    {count}
                  </span>
                </div>
                <div className="mt-2.5">
                  <p className="text-xs font-semibold text-text">{axis.label}</p>
                  <p className="mt-0.5 line-clamp-1 text-[10.5px] text-text-muted">
                    {axis.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: Filters by Date, Period, Search, Official Source & Topics */}
      <section
        aria-label="Filtros por data, tópicos e fonte oficial"
        className="mt-5 rounded-2xl border border-line-strong bg-surface/85 p-4 shadow-card"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por assunto, dado, tópico ou agência oficial..."
              aria-label="Buscar notícias oficiais"
              className="h-10 w-full rounded-xl border border-line-ui bg-deep pl-9 pr-3 text-xs text-text placeholder:text-text-muted focus:border-outros/70 focus:outline-none focus:shadow-focus"
            />
          </div>

          {/* Period quick pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "todas", label: "Todas" },
                { id: "hoje", label: "Hoje" },
                { id: "7d", label: "7 dias" },
                { id: "30d", label: "30 dias" },
              ] as const
            ).map((p) => {
              const active = !activeDate && activePeriod === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActiveDate("");
                    setActivePeriod(p.id);
                  }}
                  className={`h-9 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    active
                      ? "border-outros/65 bg-outros/15 text-text"
                      : "border-line bg-surface-2 text-text-soft hover:text-text"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Exact Date select */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative inline-flex items-center">
              <Calendar
                size={13}
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 text-text-muted"
              />
              <select
                value={activeDate}
                onChange={(e) => {
                  setActiveDate(e.target.value);
                  if (e.target.value) setActivePeriod("todas");
                }}
                aria-label="Filtrar por data exata"
                className="h-9 rounded-xl border border-line-ui bg-deep pl-8 pr-3 text-xs text-text focus:border-outros/70 focus:outline-none"
              >
                <option value="">Todas as datas</option>
                {(payload?.availableDates || []).map((dt) => (
                  <option key={dt} value={dt}>
                    {formatShortDate(dt)}
                  </option>
                ))}
              </select>
            </label>

            {/* Source select */}
            <label className="relative inline-flex items-center">
              <Filter
                size={13}
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 text-text-muted"
              />
              <select
                value={activeSource}
                onChange={(e) => setActiveSource(e.target.value)}
                aria-label="Filtrar por fonte oficial"
                className="h-9 rounded-xl border border-line-ui bg-deep pl-8 pr-3 text-xs text-text focus:border-outros/70 focus:outline-none"
              >
                <option value="">Todas as fontes oficiais</option>
                {(payload?.sources || []).map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name} ({s.count})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Dynamic Topics Cloud */}
        {payload && payload.topTopics.length > 0 ? (
          <div className="mt-3.5 border-t border-line/70 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-semibold text-text-muted">
                <Tag size={11} aria-hidden="true" className="text-outros" />
                Tópicos em alta:
              </span>
              {payload.topTopics.slice(0, 18).map((t) => {
                const isSelected = activeTopic.toLowerCase() === t.topic.toLowerCase();
                return (
                  <button
                    key={t.topic}
                    type="button"
                    onClick={() => setActiveTopic(isSelected ? "" : t.topic)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      isSelected
                        ? "border-outros bg-outros text-[#080A0F]"
                        : "border-line bg-surface-2/80 text-text-soft hover:border-outros/50 hover:text-text"
                    }`}
                  >
                    <span>{t.topic}</span>
                    <span className="font-mono text-[10px] opacity-75">{t.count}</span>
                  </button>
                );
              })}

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="ml-auto inline-flex items-center gap-1 rounded-full border border-danger/45 bg-danger/10 px-2.5 py-1 text-[11px] font-semibold text-danger transition-colors hover:bg-danger/20"
                >
                  <X size={11} aria-hidden="true" />
                  Limpar filtros
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>

      {/* Section 3: News Feed Grouped Chronologically by Date */}
      <section aria-label="Lista de notícias oficiais verificadas" className="mt-7">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-line bg-surface/60 py-16 text-center">
            <Loader2 size={24} aria-hidden="true" className="animate-spin text-outros" />
            <p className="text-sm font-medium text-text-soft">
              Carregando notícias oficiais verificadas…
            </p>
          </div>
        ) : errorMsg ? (
          <div className="rounded-3xl border border-danger/45 bg-danger/10 p-6 text-center">
            <p className="text-sm font-semibold text-danger">{errorMsg}</p>
            <button
              type="button"
              onClick={() => void loadNews(true)}
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-4 text-xs font-semibold text-text hover:bg-surface-2"
            >
              <RefreshCw size={12} aria-hidden="true" />
              Tentar novamente
            </button>
          </div>
        ) : groupedByDate.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line-strong bg-surface/60 p-10 text-center">
            <Newspaper size={28} aria-hidden="true" className="mx-auto text-text-muted" />
            <h3 className="mt-3 font-display text-lg font-semibold text-text">
              {hasActiveFilters
                ? "Nenhuma notícia encontrada com esses filtros"
                : "Primeira checagem oficial em andamento"}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-text-muted">
              {hasActiveFilters
                ? "Experimente limpar um dos filtros de eixo, tópico, data ou agência oficial."
                : "Novas notícias oficiais de alta relevância para ENEM e vestibulares são incorporadas continuamente ao acervo."}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-outros bg-outros px-4 text-xs font-semibold text-[#080A0F]"
              >
                Limpar filtros
              </button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>
                Exibindo <strong className="text-text">{visibleItems.length}</strong> de{" "}
                <strong className="text-text">{filteredItems.length}</strong>{" "}
                {filteredItems.length === 1 ? "notícia oficial verificada" : "notícias oficiais verificadas"}
              </span>
              <span>Ordenadas da mais recente para a mais antiga</span>
            </div>

            {groupedByDate.map(([dateKey, items]) => (
              <div key={dateKey} className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface-2 px-3 py-1 text-xs font-semibold text-text">
                    <Calendar size={12} aria-hidden="true" className="text-outros" />
                    {formatDateHeading(dateKey)}
                  </span>
                  <span className="text-[11px] text-text-muted">
                    {items.length} {items.length === 1 ? "notícia" : "notícias"}
                  </span>
                  <div className="h-px flex-1 bg-line/70" />
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {items.map((item) => {
                    const axisMeta = REPERTORY_AXIS_MAP[item.axis] || REPERTORY_AXES[0];
                    const AxisIcon = AXIS_ICONS[item.axis] || Newspaper;
                    return (
                      <article
                        key={item.id}
                        data-testid="official-news-card"
                        className="flex flex-col justify-between rounded-2xl border border-line-strong bg-surface/95 p-5 shadow-card transition-colors hover:border-line-ui"
                      >
                        <div>
                          {/* Top Meta Row */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setActiveAxis(item.axis)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-85 ${axisMeta.badgeClass}`}
                              >
                                <AxisIcon
                                  size={11}
                                  aria-hidden="true"
                                  style={{ color: axisMeta.accentHex }}
                                />
                                {axisMeta.label}
                              </button>

                              {(item.secondaryAxes || []).map((sec) => {
                                const secMeta = REPERTORY_AXIS_MAP[sec];
                                if (!secMeta) return null;
                                return (
                                  <button
                                    key={sec}
                                    type="button"
                                    onClick={() => setActiveAxis(sec)}
                                    className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] font-medium text-text-soft transition-colors hover:border-line-ui hover:text-text"
                                  >
                                    +{secMeta.shortLabel}
                                  </button>
                                );
                              })}
                            </div>

                            <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
                              <Clock size={11} aria-hidden="true" />
                              {formatShortDate(item.publishedDate)}
                              {formatTimeBrt(item.publishedAt)
                                ? ` · ${formatTimeBrt(item.publishedAt)}`
                                : ""}
                            </span>
                          </div>

                          {/* Verified Source Strip */}
                          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-semibold text-naturezas">
                              <CheckCircle2 size={12} aria-hidden="true" />
                              Fonte Oficial Verificada
                            </span>
                            <span className="text-text-muted">·</span>
                            <span className="font-medium text-text">{item.sourceName}</span>
                            <span className="font-mono text-[10px] text-text-muted">
                              ({item.sourceDomain})
                            </span>
                          </div>

                          {/* Headline & Factual Summary */}
                          <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-text">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-[13px] leading-relaxed text-text-soft">
                            {item.summary}
                          </p>

                          {/* ENEM / Vestibular Repertory Callout */}
                          <div className="mt-3.5 rounded-xl border border-outros/35 bg-outros/10 p-3">
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-text">
                              <Sparkles size={12} aria-hidden="true" className="text-outros" />
                              Como usar como repertório (ENEM &amp; Vestibulares)
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-text-soft">
                              {item.repertoryTip}
                            </p>
                          </div>

                          {/* Topics + Related Subjects */}
                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            {(item.topics || []).map((topic) => (
                              <button
                                key={topic}
                                type="button"
                                onClick={() => setActiveTopic(topic)}
                                className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10.5px] font-medium text-text-soft transition-colors hover:border-outros/55 hover:text-text"
                              >
                                #{topic}
                              </button>
                            ))}
                            {(item.subjects || []).map((subj) => (
                              <span
                                key={subj}
                                className="rounded-md border border-exatas/30 bg-exatas/10 px-1.5 py-0.5 text-[10px] font-medium text-text-soft"
                              >
                                {subj}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Card Actions */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3">
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-surface-2 px-3 text-[11.5px] font-semibold text-text transition-colors hover:border-line-ui hover:bg-surface-3"
                          >
                            Ler na fonte oficial
                            <ExternalLink size={11} aria-hidden="true" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleStudyWithTutor(item)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-outros/50 bg-outros/14 px-3 text-[11.5px] font-semibold text-text transition-colors hover:border-outros hover:bg-outros/22"
                          >
                            <span className="font-display font-bold text-outros">Ω</span>
                            Estudar com Ômega Tutor
                            <ArrowUpRight size={11} aria-hidden="true" className="text-outros" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}

            {visibleCount < filteredItems.length ? (
              <div className="flex flex-col items-center gap-2 pt-2">
                <button
                  type="button"
                  data-testid="load-more-news"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="inline-flex h-11 items-center gap-2 rounded-2xl border border-outros/55 bg-outros/14 px-6 text-xs font-semibold text-text transition-colors hover:border-outros hover:bg-outros/22"
                >
                  Carregar mais notícias (+{Math.min(PAGE_SIZE, filteredItems.length - visibleCount)})
                </button>
                <span className="text-[11px] text-text-muted">
                  Restam {filteredItems.length - visibleCount} notícias neste filtro
                </span>
              </div>
            ) : null}
          </div>
        )}
      </section>

      {/* Section 4: Editorial Transparency & Official Allowlist */}
      <section
        aria-label="Transparência editorial e fontes oficiais"
        className="mt-10 rounded-3xl border border-line bg-surface/75 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-text">
              <ShieldCheck size={16} aria-hidden="true" className="text-naturezas" />
              Compromisso Anti-Fake News · {OFFICIAL_AGENCIES_LIST.length} Instituições Oficiais e de Referência
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Todas as matérias publicadas têm origem direta nas instituições listadas abaixo,
              preservando links, créditos e datas originais de publicação.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {OFFICIAL_AGENCIES_LIST.map((ag) => (
            <div
              key={ag.name}
              className="rounded-xl border border-line bg-deep/65 p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-text">{ag.name}</p>
                <span className="shrink-0 rounded-full border border-line-strong bg-surface px-1.5 py-0.5 text-[9.5px] font-medium text-text-muted">
                  {ag.category}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-naturezas">{ag.domain}</p>
              <p className="mt-1 text-[11px] leading-snug text-text-muted">{ag.scope}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
