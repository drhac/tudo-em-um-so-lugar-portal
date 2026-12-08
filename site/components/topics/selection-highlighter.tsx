"use client";

import { useEffect, useState, type RefObject } from "react";
import Link from "next/link";
import { ArrowUpRight, Highlighter, Trash2, X } from "lucide-react";

import {
  addUserHighlight,
  removeUserHighlight,
  type HighlightColor,
  type UserHighlight,
} from "@/lib/user-highlights";
import { openOmegaTutor } from "@/lib/omega-tutor-store";

type SelectionTooltipProps = {
  containerRef: RefObject<HTMLDivElement | null>;
  href: string;
  subjectName: string;
  topicTitle: string;
  activePageIndex: number;
};

type TooltipCoords = {
  text: string;
  top: number;
  left: number;
};

const SWATCHES: ReadonlyArray<{
  color: HighlightColor;
  label: string;
  dotClass: string;
}> = [
  { color: "yellow", label: "Grifar em amarelo", dotClass: "bg-amber-400" },
  { color: "green", label: "Grifar em verde", dotClass: "bg-emerald-400" },
  { color: "purple", label: "Grifar em roxo", dotClass: "bg-violet-400" },
];

export function SelectionHighlighterTooltip({
  containerRef,
  href,
  subjectName,
  topicTitle,
  activePageIndex,
}: SelectionTooltipProps) {
  const [coords, setCoords] = useState<TooltipCoords | null>(null);

  useEffect(() => {
    const checkSelection = () => {
      const root = containerRef.current;
      if (!root) {
        setCoords(null);
        return;
      }
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setCoords(null);
        return;
      }
      const text = sel.toString().replace(/\s+/g, " ").trim();
      if (text.length < 8 || text.length > 420) {
        setCoords(null);
        return;
      }
      const range = sel.getRangeAt(0);
      if (!root.contains(range.commonAncestorContainer)) {
        setCoords(null);
        return;
      }
      const ancestorEl =
        range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
          ? (range.commonAncestorContainer as HTMLElement)
          : range.commonAncestorContainer.parentElement;
      if (ancestorEl?.closest(".lab-dark-surface, button, input, textarea")) {
        setCoords(null);
        return;
      }

      const rect = range.getBoundingClientRect();
      if (!rect.width && !rect.height) {
        setCoords(null);
        return;
      }

      const clampedLeft = Math.min(
        window.innerWidth - 130,
        Math.max(130, rect.left + rect.width / 2),
      );
      // Posiciona SEMPRE abaixo da seleção para não colidir com o menu nativo do navegador (que abre acima)
      const belowTop = rect.bottom + 12;
      const top =
        belowTop + 48 > window.innerHeight - 12
          ? Math.max(72, rect.top - 52)
          : belowTop;
      setCoords({ text, top, left: clampedLeft });
    };

    let selTimer: number | null = null;
    const scheduleCheck = () => {
      if (selTimer) window.clearTimeout(selTimer);
      selTimer = window.setTimeout(checkSelection, 80);
    };
    const onScroll = () => setCoords(null);

    document.addEventListener("mouseup", scheduleCheck);
    document.addEventListener("touchend", scheduleCheck);
    document.addEventListener("selectionchange", scheduleCheck);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (selTimer) window.clearTimeout(selTimer);
      document.removeEventListener("mouseup", scheduleCheck);
      document.removeEventListener("touchend", scheduleCheck);
      document.removeEventListener("selectionchange", scheduleCheck);
      window.removeEventListener("scroll", onScroll);
    };
  }, [containerRef]);

  if (!coords) return null;

  const handleSave = (color: HighlightColor) => {
    addUserHighlight({
      href,
      subjectName,
      topicTitle,
      pageIndex: activePageIndex,
      quote: coords.text,
      color,
    });
    window.getSelection()?.removeAllRanges();
    setCoords(null);
  };

  return (
    <div
      role="toolbar"
      aria-label="Grifar trecho selecionado"
      style={{
        position: "fixed",
        top: `${coords.top}px`,
        left: `${coords.left}px`,
        transform: "translateX(-50%)",
      }}
      className="z-50 flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/95 px-2.5 py-1.5 shadow-lift backdrop-blur-xl"
      onMouseDown={(e) => e.preventDefault()}
    >
      <Highlighter size={13} aria-hidden="true" className="text-outros" />
      <span className="text-[11px] font-semibold text-text">Grifar:</span>
      {SWATCHES.map((s) => (
        <button
          key={s.color}
          type="button"
          onClick={() => handleSave(s.color)}
          aria-label={s.label}
          title={s.label}
          className="grid h-6 w-6 place-items-center rounded-full border border-line-strong bg-surface-2 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:shadow-focus"
        >
          <span className={`h-3.5 w-3.5 rounded-full ${s.dotClass}`} />
        </button>
      ))}
      <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-line-strong" />
      <button
        type="button"
        onClick={() => {
          const quote = coords.text;
          window.getSelection()?.removeAllRanges();
          setCoords(null);
          openOmegaTutor({
            tab: "chat",
            mode: "explain_selection",
            quote,
            autoSend: true,
          });
        }}
        title="Explicar trecho selecionado com o Ômega Tutor"
        className="inline-flex h-6 items-center gap-1 rounded-full border border-[#FACC15]/55 bg-[#080A0F] px-2.5 text-[11px] font-semibold text-[#FEF9C3] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:shadow-focus"
      >
        <span aria-hidden="true" className="font-display font-bold text-[#FACC15]">
          Ω
        </span>
        Explicar
      </button>
    </div>
  );
}

const COLOR_BORDER: Record<HighlightColor, string> = {
  yellow: "border-l-amber-400",
  green: "border-l-emerald-400",
  purple: "border-l-violet-400",
};

export function LessonHighlightsDrawer({
  highlights,
  onJumpPage,
  onClose,
}: {
  highlights: readonly UserHighlight[];
  onJumpPage: (pageIdx: number) => void;
  onClose: () => void;
}) {
  return (
    <aside
      aria-label="Meus grifos nesta aula"
      className="mb-5 rounded-xl border border-outros/35 bg-surface/95 p-4 shadow-hair"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Highlighter size={14} aria-hidden="true" className="text-outros" />
          <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-text">
            Meus grifos nesta aula ({highlights.length})
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/revisao/?tab=grifos"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-text)] hover:underline"
          >
            Caderno completo <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel de grifos"
            className="grid h-6 w-6 place-items-center rounded-md text-text-muted hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      {highlights.length === 0 ? (
        <p className="mt-2.5 text-xs leading-relaxed text-text-muted">
          Selecione qualquer frase ou parágrafo abaixo com o mouse ou dedo para marcar com o
          marca-texto e salvar automaticamente no seu caderno pessoal.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {highlights.map((item) => (
            <li
              key={item.id}
              className={`flex items-start justify-between gap-2 rounded-lg border border-line border-l-[3px] ${COLOR_BORDER[item.color]} bg-surface-2/80 px-3 py-2 text-xs`}
            >
              <button
                type="button"
                onClick={() => onJumpPage(item.pageIndex)}
                className="min-w-0 flex-1 text-left text-text-soft transition-colors hover:text-text"
              >
                <span className="block leading-relaxed">&ldquo;{item.quote}&rdquo;</span>
                <span className="mt-1 block font-mono text-[10px] text-text-muted">
                  Página {item.pageIndex + 1}
                </span>
              </button>
              <button
                type="button"
                onClick={() => removeUserHighlight(item.id)}
                aria-label="Remover grifo"
                className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-text-muted transition-colors hover:bg-surface-3 hover:text-danger focus-visible:outline-none focus-visible:shadow-focus"
              >
                <Trash2 size={13} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
