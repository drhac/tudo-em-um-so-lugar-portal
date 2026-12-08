"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

import {
  OMEGA_TUTOR_OPEN_EVENT,
  OMEGA_TUTOR_STORE_EVENT,
  readErrorNotebook,
  type OpenOmegaTutorPayload,
} from "@/lib/omega-tutor-store";

const OmegaTutorDrawer = dynamic(
  () => import("./omega-tutor-drawer").then((mod) => mod.OmegaTutorDrawer),
  { ssr: false },
);

const AREA_ROOTS = new Set(["humanas", "exatas", "naturezas", "outros"]);

function detectLessonRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  const parts = pathname.split("/").filter(Boolean);
  return parts.length >= 3 && AREA_ROOTS.has(parts[0]);
}

export function OmegaTutorLauncher(): ReactNode {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<OpenOmegaTutorPayload | null>(null);
  const [pendingErrors, setPendingErrors] = useState(0);

  const isLessonRoute = detectLessonRoute(pathname);

  const syncBadge = useCallback(() => {
    const count = readErrorNotebook().filter((item) => !item.resolved).length;
    setPendingErrors(count);
  }, []);

  useEffect(() => {
    syncBadge();
    const onOpen = (e: Event) => {
      const custom = e as CustomEvent<OpenOmegaTutorPayload>;
      setHasLoaded(true);
      setPendingPayload(custom.detail || {});
      setOpen(true);
    };
    window.addEventListener(OMEGA_TUTOR_OPEN_EVENT, onOpen);
    window.addEventListener(OMEGA_TUTOR_STORE_EVENT, syncBadge);
    return () => {
      window.removeEventListener(OMEGA_TUTOR_OPEN_EVENT, onOpen);
      window.removeEventListener(OMEGA_TUTOR_STORE_EVENT, syncBadge);
    };
  }, [syncBadge]);

  if (pathname?.startsWith("/admin")) return null;

  // On lesson pages the pagination pill occupies `fixed bottom-4 right-4` (~44px tall).
  // Sit cleanly above it (`bottom-[74px] right-4`) with zero overlap on desktop and mobile.
  const positionClass = isLessonRoute ? "bottom-[74px] right-4" : "bottom-5 right-5";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (!hasLoaded) setHasLoaded(true);
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-label={
          open
            ? "Minimizar Ômega Tutor"
            : "Abrir Ômega Tutor — Assistente de Estudos"
        }
        title={open ? "Minimizar Ômega Tutor" : "Ômega Tutor · Assistente de Estudos"}
        className={`fixed ${positionClass} z-40 inline-flex h-11 items-center gap-2 rounded-full border transition-all duration-200 ease-out hover:scale-[1.04] focus-visible:outline-none focus-visible:shadow-focus active:scale-95 ${
          open
            ? "border-[#FACC15]/75 bg-[#FACC15] px-3.5 text-xs font-semibold text-[#080A0F] shadow-[0_10px_28px_rgba(250,204,21,0.34)]"
            : "border-[#FACC15]/55 bg-[#080A0F]/95 px-3 text-xs font-semibold text-[#FEF9C3] shadow-[0_10px_30px_rgba(0,0,0,0.5),0_0_20px_rgba(250,204,21,0.22)] backdrop-blur-xl sm:px-3.5"
        }`}
      >
        {open ? (
          <>
            <ChevronDown size={16} aria-hidden="true" className="shrink-0" />
            <span className="hidden sm:inline">Ômega Tutor</span>
          </>
        ) : (
          <>
            <span className="relative flex h-6 w-6 items-center justify-center rounded-full border border-[#FACC15]/60 bg-[#FACC15]/15 font-display text-sm font-bold text-[#FACC15]">
              Ω
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border border-[#080A0F] bg-emerald-400"
              />
            </span>
            <span className="hidden sm:inline">Ômega Tutor</span>
            {pendingErrors > 0 ? (
              <span className="rounded-full bg-[#FACC15] px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#080A0F]">
                {pendingErrors}
              </span>
            ) : null}
          </>
        )}
      </button>

      {hasLoaded ? (
        <OmegaTutorDrawer
          open={open}
          isLessonRoute={isLessonRoute}
          onClose={() => setOpen(false)}
          initialPayload={pendingPayload}
          onConsumePayload={() => setPendingPayload(null)}
        />
      ) : null}
    </>
  );
}
