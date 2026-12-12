"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brain, CheckCircle2, Compass, Flame, LayoutGrid, Newspaper, Search, Shield } from "lucide-react";

import { TOTAL_CATALOG_LESSONS } from "@/lib/catalog-index";
import { useFlashcardsStore } from "@/lib/flashcards-sm2";
import { type AreaId } from "@/lib/subjects";
import { useStudyProgress } from "@/lib/study-progress";
import { openCommandPalette } from "./command-palette";

function areaFromPath(pathname: string | null): AreaId | undefined {
  if (!pathname) return undefined;
  const seg = pathname.split("/").filter(Boolean)[0];
  if (seg === "humanas" || seg === "exatas" || seg === "naturezas" || seg === "outros") {
    return seg;
  }
  return undefined;
}

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const currentArea = areaFromPath(pathname);
  const { totalCompleted, streak } = useStudyProgress();
  const { dueCount } = useFlashcardsStore();
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (isHome) {
      setScrollProgress(0);
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (max <= 80) {
        setScrollProgress(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      setScrollProgress(ratio);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome, pathname]);

  return (
    <header
      data-area={currentArea}
      className="sticky top-0 z-40 h-16 border-b border-line/80 bg-bg/85 backdrop-blur-xl"
    >
      <div className="container-page flex h-full items-center justify-between gap-3">
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className="group flex min-h-11 shrink-0 items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:shadow-focus sm:gap-2.5"
        >
          <span
            aria-hidden="true"
            className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#FACC15]/50 bg-[#080A0F] shadow-[0_0_14px_rgba(250,204,21,0.22)] transition-transform duration-base ease-snap group-hover:scale-110 group-hover:rotate-3"
          >
            <svg
              viewBox="0 0 64 64"
              className="h-full w-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <radialGradient id="hdr-omega-glow" cx="50%" cy="46%" r="52%">
                  <stop offset="0%" stopColor="#FACC15" stopOpacity="0.32" />
                  <stop offset="65%" stopColor="#CA8A04" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#080A0F" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="hdr-omega-stroke" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FEF9C3" />
                  <stop offset="48%" stopColor="#FACC15" />
                  <stop offset="100%" stopColor="#CA8A04" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" fill="url(#hdr-omega-glow)" />
              <g fill="#FACC15" fillOpacity="0.34">
                <circle cx="11" cy="14" r="1.4" />
                <circle cx="53" cy="14" r="1.4" />
                <circle cx="9" cy="31" r="1.2" />
                <circle cx="55" cy="31" r="1.2" />
                <circle cx="32" cy="7" r="1.3" />
              </g>
              <path
                d="M12.5 46.5V50.5H24.5V43.5C19.1 40.3 15.6 34.5 15.6 27.9C15.6 18.6 22.9 11.5 32 11.5C41.1 11.5 48.4 18.6 48.4 27.9C48.4 34.5 44.9 40.3 39.5 43.5V50.5H51.5V46.5"
                stroke="url(#hdr-omega-stroke)"
                strokeWidth="5.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M20.5 27.9C20.5 21.4 25.6 16.4 32 16.4C38.4 16.4 43.5 21.4 43.5 27.9"
                stroke="#FEF9C3"
                strokeOpacity="0.55"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray="2.5 4"
              />
            </svg>
          </span>
          <span className="hidden whitespace-nowrap font-display text-[15px] font-semibold tracking-[-0.02em] text-text min-[440px]:inline">
            Tudo em um <em className="font-normal italic text-focus">só</em> lugar
          </span>
          <span className="whitespace-nowrap font-display text-[14px] font-semibold tracking-[-0.02em] text-text min-[440px]:hidden">
            Portal
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {streak > 0 ? (
            <span
              title={`Sequência ativa: ${streak} ${streak === 1 ? "dia estudando" : "dias seguidos estudando"}`}
              className="hidden h-8 items-center gap-1 rounded-full border border-outros/35 bg-outros/10 px-2.5 text-xs font-semibold tabular-nums text-[#fde68a] sm:inline-flex"
            >
              <Flame size={13} aria-hidden="true" className="text-outros" />
              <span>{streak}d</span>
            </span>
          ) : null}

          {totalCompleted > 0 ? (
            <span
              title={`${totalCompleted} de ${TOTAL_CATALOG_LESSONS} aulas concluídas`}
              className="hidden h-8 items-center gap-1.5 rounded-full border border-naturezas/40 bg-naturezas/12 px-2.5 text-xs font-medium tabular-nums text-[#a7f3d0] md:inline-flex"
              style={{ backgroundColor: "rgba(16, 185, 129, 0.12)" }}
            >
              <CheckCircle2 size={13} aria-hidden="true" className="text-naturezas" />
              <span>
                {totalCompleted}
                <span className="text-text-muted">/{TOTAL_CATALOG_LESSONS}</span>
              </span>
            </span>
          ) : null}

          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Abrir busca rápida em todas as matérias e aulas (Ctrl+K)"
            className="inline-flex h-9 items-center gap-2 rounded-full border border-line-ui bg-surface-2/85 px-2.5 text-xs font-medium text-text-soft transition-[background-color,border-color,color,transform] duration-base ease-standard hover:border-focus/60 hover:bg-surface-3 hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] sm:px-3"
          >
            <Search aria-hidden="true" focusable="false" size={14} strokeWidth={2} className="text-focus" />
            <span className="hidden sm:inline">Buscar aula</span>
            <kbd className="hidden rounded-xs border border-line-strong bg-surface px-1.5 py-0.5 font-mono text-[10px] text-text-muted lg:inline-block">
              Ctrl K
            </kbd>
          </button>

          <Link
            href="/explorar/"
            aria-current={pathname?.startsWith("/explorar") ? "page" : undefined}
            title="Explorar: 1 conceito em 30 segundos (estudo passivo)"
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-base ease-standard focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] sm:px-3 ${
              pathname?.startsWith("/explorar")
                ? "border-humanas/50 bg-humanas/15 text-[#C4B5FD]"
                : "border-line-strong bg-surface/80 text-text-soft hover:border-line-ui hover:bg-surface-2 hover:text-text"
            }`}
          >
            <Compass aria-hidden="true" focusable="false" size={14} strokeWidth={1.9} className="text-humanas" />
            <span className="hidden lg:inline">Explorar</span>
          </Link>

          <Link
            href="/atualidades/"
            aria-current={pathname?.startsWith("/atualidades") ? "page" : undefined}
            aria-label="Atualidades & Repertório Oficial — Notícias verificadas a cada 30 minutos"
            title="Atualidades & Repertório Oficial (checagem automática a cada 30 min)"
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-base ease-standard focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] sm:px-3 ${
              pathname?.startsWith("/atualidades")
                ? "border-naturezas/55 bg-naturezas/15 text-text"
                : "border-line-strong bg-surface/80 text-text-soft hover:border-naturezas/45 hover:bg-surface-2 hover:text-text"
            }`}
          >
            <Newspaper aria-hidden="true" focusable="false" size={14} strokeWidth={1.9} className="text-naturezas" />
            <span className="hidden xl:inline">Atualidades</span>
          </Link>

          <Link
            href="/revisao/"
            aria-current={pathname?.startsWith("/revisao") ? "page" : undefined}
            title="Central de Revisão Diária (Flashcards SM-2)"
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-base ease-standard focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] sm:px-3 ${
              pathname?.startsWith("/revisao")
                ? "border-exatas/50 bg-exatas/15 text-[#BAE6FD]"
                : "border-line-strong bg-surface/80 text-text-soft hover:border-line-ui hover:bg-surface-2 hover:text-text"
            }`}
          >
            <Brain aria-hidden="true" focusable="false" size={14} strokeWidth={1.9} className="text-exatas" />
            <span className="hidden md:inline">Revisão</span>
            {dueCount > 0 ? (
              <span className="rounded-full bg-exatas/20 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#BAE6FD]">
                {dueCount}
              </span>
            ) : null}
          </Link>

          {!isHome ? (
            <Link
              href="/"
              aria-label="Voltar ao Painel inicial"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong bg-surface/80 px-2.5 text-xs font-medium text-text-soft transition-[background-color,border-color,color,transform] duration-base ease-standard hover:border-line-ui hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] sm:px-3"
            >
              <LayoutGrid aria-hidden="true" focusable="false" size={14} strokeWidth={1.75} />
              <span className="hidden sm:inline">Painel</span>
            </Link>
          ) : null}

          <Link
            href="/admin/"
            aria-current={pathname?.startsWith("/admin") ? "page" : undefined}
            aria-label="Acessar Painel Administrativo"
            title="Painel Administrativo"
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-base ease-standard focus-visible:outline-none focus-visible:shadow-focus active:scale-[0.97] sm:px-3 ${
              pathname?.startsWith("/admin")
                ? "border-outros/60 bg-outros/15 text-text"
                : "border-line-strong bg-surface/80 text-text-soft hover:border-outros/45 hover:bg-surface-2 hover:text-text"
            }`}
          >
            <Shield aria-hidden="true" focusable="false" size={14} strokeWidth={1.9} className="text-outros" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </div>
      </div>

      {!isHome && scrollProgress > 0.01 ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
        >
          <div
            className="h-full origin-left transition-transform duration-75 ease-out"
            style={{
              transform: `scaleX(${scrollProgress})`,
              backgroundColor: "var(--accent)",
              boxShadow: "0 0 10px var(--accent-glow)",
            }}
          />
        </div>
      ) : null}
    </header>
  );
}
