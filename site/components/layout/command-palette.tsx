"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Compass,
  Search,
  Sparkles,
  X,
} from "lucide-react";

import {
  ALL_CATALOG_LESSONS,
  SUBJECT_CATALOG,
  TOTAL_CATALOG_LESSONS,
} from "@/lib/catalog-index";
import { normalizeTerm, type AreaId } from "@/lib/subjects";
import { useStudyProgress } from "@/lib/study-progress";
import { financialTools } from "@/components/tools/catalog";

export const OPEN_COMMAND_PALETTE_EVENT = "open-command-palette";

export function openCommandPalette(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
}

type PaletteTab = "all" | "subjects" | "lessons" | "completed";

type PaletteEntry = {
  id: string;
  kind: "subject" | "lesson" | "tool";
  title: string;
  subtitle: string;
  badge: string;
  href: string;
  areaId: AreaId;
  searchText: string;
};

const AREA_DOT_CLASS: Record<AreaId, string> = {
  humanas: "bg-humanas",
  exatas: "bg-exatas",
  naturezas: "bg-naturezas",
  outros: "bg-outros",
};

const ALL_ENTRIES: PaletteEntry[] = [
  ...SUBJECT_CATALOG.map((subject) => ({
    id: `subject:${subject.slug}`,
    kind: "subject" as const,
    title: subject.name,
    subtitle: subject.description,
    badge:
      subject.kind === "tools"
        ? `${subject.areaLabel} · 8 calculadoras`
        : `${subject.areaLabel} · ${subject.lessonHrefs.length} aulas`,
    href: subject.href,
    areaId: subject.areaId,
    searchText: normalizeTerm(`${subject.name} ${subject.areaLabel} ${subject.description}`),
  })),
  ...financialTools.map((tool) => ({
    id: `tool:${tool.id}`,
    kind: "tool" as const,
    title: tool.title,
    subtitle: tool.subtitle,
    badge: "Matemática Financeira · Calculadora",
    href: `/exatas/matematica-financeira/#${tool.id}`,
    areaId: "exatas" as const,
    searchText: normalizeTerm(`${tool.title} ${tool.subtitle} matematica financeira calculadora`),
  })),
  ...ALL_CATALOG_LESSONS.map((lesson) => ({
    id: `lesson:${lesson.href}`,
    kind: "lesson" as const,
    title: lesson.title,
    subtitle: lesson.description,
    badge: `${lesson.subjectName}${lesson.year ? ` · ${lesson.year}º ano` : ""}`,
    href: lesson.href,
    areaId: lesson.areaId,
    searchText: normalizeTerm(
      `${lesson.title} ${lesson.subjectName} ${lesson.areaLabel} ${lesson.description}`,
    ),
  })),
];

const TABS: { id: PaletteTab; label: string }[] = [
  { id: "all", label: "Tudo" },
  { id: "subjects", label: "Matérias" },
  { id: "lessons", label: "Aulas" },
  { id: "completed", label: "Concluídas" },
];

export function CommandPalette() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { isCompleted, totalCompleted } = useStudyProgress();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<PaletteTab>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    const onCustomOpen = () => {
      setOpen(true);
      setActiveIndex(0);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
        setActiveIndex(0);
        return;
      }
      if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(id);
    };
  }, [open]);

  const term = normalizeTerm(query);

  const filtered = useMemo(() => {
    const terms = term.split(/\s+/).filter(Boolean);
    const pool = ALL_ENTRIES.filter((entry) => {
      if (tab === "subjects" && entry.kind !== "subject") return false;
      if (tab === "lessons" && entry.kind !== "lesson") return false;
      if (tab === "completed" && !(entry.kind === "lesson" && isCompleted(entry.href))) {
        return false;
      }
      if (terms.length === 0) return true;
      return terms.every((t) => entry.searchText.includes(t));
    });

    if (terms.length > 0) {
      pool.sort((a, b) => {
        const aTitle = normalizeTerm(a.title);
        const bTitle = normalizeTerm(b.title);
        const aStarts = aTitle.startsWith(terms[0]) ? 0 : aTitle.includes(terms[0]) ? 1 : 2;
        const bStarts = bTitle.startsWith(terms[0]) ? 0 : bTitle.includes(terms[0]) ? 1 : 2;
        if (aStarts !== bStarts) return aStarts - bStarts;
        if (a.kind !== b.kind) return a.kind === "subject" ? -1 : 1;
        return 0;
      });
    }

    return pool.slice(0, 32);
  }, [term, tab, isCompleted]);

  useEffect(() => {
    setActiveIndex(0);
  }, [term, tab]);

  const selectEntry = useCallback(
    (entry: PaletteEntry | undefined) => {
      if (!entry) return;
      setOpen(false);
      const trimmed = query.trim();
      if (entry.kind === "lesson" && trimmed.length >= 2) {
        const [base, hash] = entry.href.split("#");
        const sep = base.includes("?") ? "&" : "?";
        router.push(`${base}${sep}q=${encodeURIComponent(trimmed)}${hash ? `#${hash}` : ""}`);
      } else {
        router.push(entry.href);
      }
    },
    [router, query],
  );

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length,
      );
    } else if (event.key === "Enter" && filtered[activeIndex]) {
      event.preventDefault();
      selectEntry(filtered[activeIndex]);
    }
  }

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-palette-idx="${activeIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  return (
    <AnimatePresence>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Busca rápida em matérias, aulas e calculadoras"
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pb-8 pt-[8vh] sm:pt-[12vh]"
        >
          <motion.div
            aria-hidden="true"
            onClick={close}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -6 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 32, mass: 0.8 }
            }
            className="relative z-10 flex max-h-[78vh] w-full max-w-[40rem] flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface/95 shadow-lift backdrop-blur-2xl"
          >
            <div
              aria-hidden="true"
              className="h-[2px] w-full bg-gradient-to-r from-humanas via-exatas to-outros opacity-80"
            />

            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <Search size={18} aria-hidden="true" className="shrink-0 text-focus" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={`Buscar nas 19 matérias e ${TOTAL_CATALOG_LESSONS} aulas (ex.: UEM, Era Vargas, Juros, Genética)…`}
                aria-label="Termo de busca global"
                className="min-w-0 flex-1 bg-transparent text-body text-text placeholder:text-text-muted focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Limpar termo"
                  className="grid h-8 w-8 place-items-center rounded-sm text-text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={close}
                aria-label="Fechar busca rápida"
                className="rounded-xs border border-line-strong bg-surface-2 px-2 py-1 font-mono text-[11px] text-text-muted transition-colors hover:border-line-ui hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                ESC
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 bg-deep/55 px-4 py-2">
              <div role="tablist" aria-label="Filtrar tipo de resultado" className="flex items-center gap-1">
                {TABS.map((item) => {
                  const active = tab === item.id;
                  const label =
                    item.id === "completed" && totalCompleted > 0
                      ? `${item.label} (${totalCompleted})`
                      : item.label;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(item.id)}
                      className={`relative rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                        active ? "text-text" : "text-text-muted hover:text-text-soft"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="palette-tab-pill"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 -z-10 rounded-full border border-line-strong bg-surface-3"
                        />
                      ) : null}
                      {label}
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] tabular-nums text-text-muted">
                ↑↓ navegar · Enter abrir
              </span>
            </div>

            <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  <Sparkles size={22} aria-hidden="true" className="text-text-muted" />
                  <p className="mt-3 text-sm font-medium text-text">
                    {tab === "completed" && totalCompleted === 0
                      ? "Nenhuma aula marcada como concluída ainda."
                      : "Nenhum resultado encontrado para essa busca."}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {tab === "completed" && totalCompleted === 0
                      ? "Abra qualquer aula e clique em “Concluir aula” para acompanhar seu avanço aqui."
                      : "Tente buscar pelo nome da matéria, tema, autor ou vestibular (ex.: UFPR, UEM, Funções, Romantismo)."}
                  </p>
                </div>
              ) : (
                <ul role="listbox" aria-label="Resultados da busca rápida" className="space-y-1">
                  {filtered.map((entry, idx) => {
                    const active = idx === activeIndex;
                    const done = entry.kind === "lesson" && isCompleted(entry.href);
                    return (
                      <li key={entry.id} role="option" aria-selected={active}>
                        <button
                          type="button"
                          data-palette-idx={idx}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => selectEntry(entry)}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                            active ? "bg-surface-3 text-text" : "text-text-soft hover:bg-surface-2"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-sm border border-line-strong bg-surface-2 text-text-soft"
                          >
                            {entry.kind === "subject" ? (
                              <Compass size={16} />
                            ) : entry.kind === "tool" ? (
                              <Calculator size={16} />
                            ) : (
                              <BookOpen size={16} />
                            )}
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span
                                aria-hidden="true"
                                className={`h-2 w-2 shrink-0 rounded-full ${AREA_DOT_CLASS[entry.areaId]}`}
                              />
                              <span className="truncate text-sm font-semibold text-text">
                                {entry.title}
                              </span>
                              <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] text-text-muted">
                                {entry.badge}
                              </span>
                              {done ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-naturezas/15 px-2 py-0.5 text-[11px] font-medium text-[#a7f3d0]">
                                  <CheckCircle2 size={11} aria-hidden="true" className="text-naturezas" />
                                  Concluído
                                </span>
                              ) : null}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-text-muted">
                              {entry.subtitle}
                            </span>
                          </span>

                          <ArrowUpRight
                            size={15}
                            aria-hidden="true"
                            className={`shrink-0 transition-transform ${
                              active ? "translate-x-0.5 -translate-y-0.5 text-focus" : "text-text-muted"
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
