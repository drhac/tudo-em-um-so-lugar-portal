"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Search, X } from "lucide-react";

import { areas, type AreaId } from "@/lib/subjects";

export type AreaFilter = AreaId | "todas";

type SearchBarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  filter: AreaFilter;
  onFilterChange: (value: AreaFilter) => void;
  onClear: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
  status: string;
  emptyHint?: string;
};

const chips: { id: AreaFilter; label: string }[] = [
  { id: "todas", label: "Todas" },
  ...areas.map((area) => ({ id: area.id, label: area.label })),
];

export function SearchBar({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  onClear,
  inputRef,
  status,
  emptyHint,
}: SearchBarProps) {
  const reduceMotion = useReducedMotion();
  const hasValue = query.length > 0 || filter !== "todas";
  const [compact, setCompact] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastRun = 0;

    function update() {
      const element = barRef.current;
      if (!element) return;
      const isDesktop = window.matchMedia("(min-width: 768px)").matches;
      const stuck = isDesktop && element.getBoundingClientRect().top <= 65;
      setCompact((previous) => (previous === stuck ? previous : stuck));
    }

    function handleScroll() {
      const now = Date.now();
      if (now - lastRun < 80) return;
      lastRun = now;
      update();
    }

    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active instanceof HTMLElement && active.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }

    window.addEventListener("keydown", handleShortcut, { capture: true });
    return () => window.removeEventListener("keydown", handleShortcut, { capture: true });
  }, [inputRef]);

  return (
    <div
      id="busca"
      ref={barRef}
      className={`z-30 scroll-mt-20 border-y backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-base ease-standard md:sticky md:top-16 ${
        compact ? "border-line bg-bg/95 shadow-card" : "border-line/70 bg-bg/85"
      }`}
    >
      <div
        className={`container-page py-4 transition-[padding] duration-base ease-standard ${
          compact ? "md:py-2.5" : ""
        }`}
      >
        <form role="search" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="busca-input" className="sr-only">
            Buscar matéria ou aula por nome
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              focusable="false"
              size={18}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              id="busca-input"
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query.length > 0) {
                  event.preventDefault();
                  onQueryChange("");
                }
              }}
              placeholder="Filtrar matérias ou aulas (ex.: Redação UEM, Era Vargas, Funções, Genética)…"
              autoComplete="off"
              spellCheck={false}
              className={`w-full rounded-md border border-line-ui bg-surface-2 pl-11 pr-12 text-body text-text placeholder:text-text-muted transition-[height,border-color,box-shadow,background-color] duration-base ease-standard hover:border-focus/45 focus-visible:border-focus focus-visible:bg-surface-3 focus-visible:outline-none focus-visible:shadow-focus ${
                compact ? "h-10" : "h-12"
              }`}
            />
            {query.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  onQueryChange("");
                  inputRef.current?.focus();
                }}
                aria-label="Limpar texto da busca"
                className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-sm text-text-muted transition-colors duration-fast hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
              >
                <X aria-hidden="true" focusable="false" size={16} strokeWidth={1.75} />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-xs border border-line-strong bg-surface px-2 py-0.5 font-mono text-xs text-text-muted sm:inline-block"
              >
                /
              </kbd>
            )}
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filtrar matérias por área"
            className="no-scrollbar -mx-1 flex max-w-full items-center gap-1.5 overflow-x-auto px-1 py-0.5"
          >
            {chips.map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  data-area={chip.id === "todas" ? undefined : chip.id}
                  aria-pressed={active}
                  onClick={() => onFilterChange(chip.id)}
                  className={`relative isolate inline-flex shrink-0 items-center gap-2 rounded-full border font-medium transition-colors duration-base focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.96] ${
                    compact ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-sm"
                  } ${
                    active
                      ? "border-transparent text-[var(--accent-text)]"
                      : "border-line bg-surface text-text-soft hover:border-line-strong hover:text-text"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="hub-area-filter-pill"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 400, damping: 30 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full"
                      style={{
                        backgroundColor: "color-mix(in srgb, var(--accent) 18%, var(--surface-2))",
                        boxShadow:
                          "inset 0 0 0 1px color-mix(in srgb, var(--accent) 52%, transparent), 0 6px 18px -8px var(--accent-glow)",
                      }}
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full transition-transform duration-base"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      boxShadow: active ? "0 0 8px var(--accent-glow)" : "none",
                      transform: active ? "scale(1.2)" : "scale(1)",
                    }}
                  />
                  {chip.label}
                </button>
              );
            })}

            {hasValue ? (
              <button
                type="button"
                onClick={onClear}
                className={`shrink-0 rounded-full border border-line-ui px-3 text-text-soft transition-colors duration-base ease-standard hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus ${
                  compact ? "h-8 text-xs" : "h-9 text-sm"
                }`}
              >
                Limpar filtro
              </button>
            ) : null}
          </div>

          <p
            role="status"
            aria-live="polite"
            className="ml-auto text-xs tabular-nums text-text-muted"
          >
            {emptyHint ?? status}
          </p>
        </div>
      </div>
    </div>
  );
}
