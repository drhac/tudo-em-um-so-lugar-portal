"use client";

import {
  BookOpen,
  Eye,
  Headphones,
  Highlighter,
  Moon,
  ScrollText,
  Sun,
} from "lucide-react";

import {
  FONT_SCALE_ORDER,
  type ReadingFontScale,
  type ReadingLayoutMode,
  type ReadingPreferences,
  type ReadingTheme,
} from "@/lib/reading-preferences";

type ReadingComfortBarProps = {
  prefs: ReadingPreferences;
  onUpdate: (patch: Partial<ReadingPreferences>) => void;
  totalPages: number;
  audioOpen: boolean;
  onToggleAudio: () => void;
  highlightsCount: number;
  highlightsOpen: boolean;
  onToggleHighlights: () => void;
};

const THEME_OPTIONS: ReadonlyArray<{
  id: ReadingTheme;
  label: string;
  icon: "moon" | "book" | "sun";
}> = [
  { id: "night", label: "Noite", icon: "moon" },
  { id: "sepia", label: "Sépia", icon: "book" },
  { id: "light", label: "Claro", icon: "sun" },
];

export function ReadingComfortBar({
  prefs,
  onUpdate,
  totalPages,
  audioOpen,
  onToggleAudio,
  highlightsCount,
  highlightsOpen,
  onToggleHighlights,
}: ReadingComfortBarProps) {
  const fontIdx = FONT_SCALE_ORDER.indexOf(prefs.fontScale);

  const stepFont = (delta: number) => {
    const nextIdx = Math.max(0, Math.min(FONT_SCALE_ORDER.length - 1, fontIdx + delta));
    const nextScale: ReadingFontScale = FONT_SCALE_ORDER[nextIdx] ?? "md";
    onUpdate({ fontScale: nextScale });
  };

  const toggleLayout = () => {
    const next: ReadingLayoutMode = prefs.layoutMode === "continuous" ? "paged" : "continuous";
    onUpdate({ layoutMode: next });
  };

  return (
    <div
      role="region"
      aria-label="Controles de conforto de leitura"
      className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface/85 px-3 py-2 shadow-hair"
    >
      {/* Grupo 1: Temas de leitura */}
      <div
        role="group"
        aria-label="Tema de leitura"
        className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2/80 p-0.5"
      >
        {THEME_OPTIONS.map((opt) => {
          const active = prefs.theme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdate({ theme: opt.id })}
              aria-pressed={active}
              className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
                active
                  ? "bg-text text-inverse shadow-hair"
                  : "text-text-soft hover:bg-surface-3 hover:text-text"
              }`}
            >
              {opt.icon === "moon" ? (
                <Moon size={12} aria-hidden="true" />
              ) : opt.icon === "book" ? (
                <BookOpen size={12} aria-hidden="true" />
              ) : (
                <Sun size={12} aria-hidden="true" />
              )}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Grupo 2: Fonte, Paginação/Contínuo, Foco, Áudio e Grifos */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div
          role="group"
          aria-label="Tamanho da fonte"
          className="inline-flex items-center rounded-full border border-line bg-surface-2/80 p-0.5"
        >
          <button
            type="button"
            disabled={fontIdx <= 0}
            onClick={() => stepFont(-1)}
            aria-label="Diminuir fonte"
            className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-semibold text-text-soft transition-colors hover:bg-surface-3 hover:text-text disabled:opacity-35 focus-visible:outline-none focus-visible:shadow-focus"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ fontScale: "md" })}
            aria-label="Tamanho padrão da fonte"
            className={`grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
              prefs.fontScale === "md"
                ? "text-[var(--accent-text)]"
                : "text-text-muted hover:text-text"
            }`}
          >
            A
          </button>
          <button
            type="button"
            disabled={fontIdx >= FONT_SCALE_ORDER.length - 1}
            onClick={() => stepFont(1)}
            aria-label="Aumentar fonte"
            className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-semibold text-text-soft transition-colors hover:bg-surface-3 hover:text-text disabled:opacity-35 focus-visible:outline-none focus-visible:shadow-focus"
          >
            A+
          </button>
        </div>

        {totalPages > 1 ? (
          <button
            type="button"
            onClick={toggleLayout}
            aria-pressed={prefs.layoutMode === "continuous"}
            title={
              prefs.layoutMode === "continuous"
                ? "Voltar ao modo paginado"
                : "Ler toda a aula em rolagem contínua"
            }
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
              prefs.layoutMode === "continuous"
                ? "border-[var(--accent)]/50 bg-[var(--accent)]/15 text-[var(--accent-text)]"
                : "border-line bg-surface-2/80 text-text-soft hover:border-line-strong hover:text-text"
            }`}
          >
            <ScrollText size={13} aria-hidden="true" />
            <span>{prefs.layoutMode === "continuous" ? "Contínuo" : "Paginado"}</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => onUpdate({ focusMode: !prefs.focusMode })}
          aria-pressed={prefs.focusMode}
          title="Modo Foco (reduz elementos periféricos)"
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
            prefs.focusMode
              ? "border-[var(--accent)]/50 bg-[var(--accent)]/15 text-[var(--accent-text)]"
              : "border-line bg-surface-2/80 text-text-soft hover:border-line-strong hover:text-text"
          }`}
        >
          <Eye size={13} aria-hidden="true" />
          <span className="hidden sm:inline">Foco</span>
        </button>

        <button
          type="button"
          onClick={onToggleAudio}
          aria-pressed={audioOpen}
          title="Ouvir aula narrada (áudio passivo pt-BR)"
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
            audioOpen
              ? "border-naturezas/50 bg-naturezas/15 text-[#a7f3d0]"
              : "border-line bg-surface-2/80 text-text-soft hover:border-line-strong hover:text-text"
          }`}
        >
          <Headphones size={13} aria-hidden="true" />
          <span>Ouvir</span>
        </button>

        <button
          type="button"
          onClick={onToggleHighlights}
          aria-pressed={highlightsOpen}
          title="Meus grifos nesta aula (selecione qualquer texto para grifar)"
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:shadow-focus ${
            highlightsOpen || highlightsCount > 0
              ? "border-outros/45 bg-outros/12 text-[#fde68a]"
              : "border-line bg-surface-2/80 text-text-soft hover:border-line-strong hover:text-text"
          }`}
        >
          <Highlighter size={13} aria-hidden="true" />
          <span className="hidden sm:inline">Grifos</span>
          {highlightsCount > 0 ? <span>({highlightsCount})</span> : null}
        </button>
      </div>
    </div>
  );
}
