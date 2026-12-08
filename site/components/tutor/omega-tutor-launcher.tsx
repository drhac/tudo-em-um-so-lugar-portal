"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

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

export function OmegaTutorLauncher(): ReactNode {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<OpenOmegaTutorPayload | null>(null);
  const [pendingErrors, setPendingErrors] = useState(0);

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

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => {
            setHasLoaded(true);
            setOpen(true);
          }}
          aria-label="Abrir Ômega Tutor — Assistente de Estudos com IA"
          title="Ômega Tutor · Assistente de Estudos"
          className="fixed bottom-5 right-5 z-40 inline-flex h-12 items-center gap-2 rounded-full border border-[#FACC15]/55 bg-[#080A0F]/95 px-3.5 text-xs font-semibold text-[#FEF9C3] shadow-[0_10px_30px_rgba(0,0,0,0.5),0_0_20px_rgba(250,204,21,0.22)] backdrop-blur-xl transition-transform duration-base ease-snap hover:scale-105 focus-visible:outline-none focus-visible:shadow-focus active:scale-95 sm:px-4"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FACC15]/60 bg-[#FACC15]/15 font-display text-sm font-bold text-[#FACC15]"
          >
            Ω
          </span>
          <span className="hidden sm:inline">Ômega Tutor</span>
          {pendingErrors > 0 ? (
            <span className="rounded-full bg-[#FACC15] px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-[#080A0F]">
              {pendingErrors}
            </span>
          ) : null}
        </button>
      ) : null}

      {hasLoaded ? (
        <OmegaTutorDrawer
          open={open}
          onClose={() => setOpen(false)}
          initialPayload={pendingPayload}
          onConsumePayload={() => setPendingPayload(null)}
        />
      ) : null}
    </>
  );
}
