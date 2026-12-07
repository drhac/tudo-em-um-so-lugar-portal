"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";

export type GlossaryEntry = {
  term: string;
  norm: string;
  summary: string;
  href: string;
  subject: string;
  areaId: "humanas" | "exatas" | "naturezas" | "outros";
};

const AREA_DOT: Record<GlossaryEntry["areaId"], string> = {
  humanas: "bg-humanas",
  exatas: "bg-exatas",
  naturezas: "bg-naturezas",
  outros: "bg-outros",
};

export function GlossaryTermChip({
  label,
  entry,
}: {
  label: string;
  entry: GlossaryEntry;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; below: boolean } | null>(
    null,
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const cancelClose = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openPopover = () => {
    cancelClose();
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cardHalfW = 152; // ~304px wide card
    const left = Math.min(
      window.innerWidth - cardHalfW - 12,
      Math.max(cardHalfW + 12, rect.left + rect.width / 2),
    );
    const below = rect.top < 175;
    const top = below ? rect.bottom + 8 : rect.top - 8;
    setCoords({ top, left, below });
    setOpen(true);
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 150);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (!triggerRef.current?.contains(e.target as Node)) {
        const targetEl = e.target as HTMLElement | null;
        if (!targetEl?.closest("[data-glossary-popover='true']")) {
          setOpen(false);
        }
      }
    };
    const onScroll = () => setOpen(false);

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("scroll", onScroll);
      cancelClose();
    };
  }, [open]);

  return (
    <span className="inline">
      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={openPopover}
        onMouseLeave={scheduleClose}
        onFocus={openPopover}
        onBlur={scheduleClose}
        onClick={(e) => {
          e.preventDefault();
          openPopover();
        }}
        aria-expanded={open}
        data-glossary-term={entry.norm}
        className="inline cursor-pointer rounded-xs font-inherit text-inherit underline decoration-dotted decoration-[var(--accent-soft)]/60 underline-offset-4 transition-colors hover:decoration-[var(--accent)] hover:text-[var(--accent-text)] focus-visible:outline-none focus-visible:shadow-focus"
      >
        {label}
      </button>

      {open && coords ? (
        <span
          role="dialog"
          aria-label={`Definição rápida: ${entry.term}`}
          data-glossary-popover="true"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          style={{
            position: "fixed",
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            transform: coords.below ? "translate(-50%, 0)" : "translate(-50%, -100%)",
          }}
          className="z-50 block w-[min(19rem,calc(100vw-1.5rem))] rounded-xl border border-line-strong bg-surface/95 p-3.5 text-left shadow-lift backdrop-blur-xl"
        >
          <span className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.07em] text-text-muted">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${AREA_DOT[entry.areaId]}`}
              />
              {entry.subject}
            </span>
            <BookOpen size={12} aria-hidden="true" className="text-[var(--accent-text)]" />
          </span>

          <span className="mt-1 block font-display text-sm font-semibold text-text">
            {entry.term}
          </span>

          <span className="mt-1 block text-xs leading-relaxed text-text-soft">
            {entry.summary}
          </span>

          <Link
            href={entry.href}
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline"
          >
            Abrir aula completa <ArrowUpRight size={12} aria-hidden="true" />
          </Link>
        </span>
      ) : null}
    </span>
  );
}
